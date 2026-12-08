using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Npgsql;

namespace Pathway.Shared.Api
{
    public sealed class PostgresExceptionHandler(
    IProblemDetailsService problemDetailsService,
    IHostEnvironment environment,
    ILogger<PostgresExceptionHandler> logger) : IExceptionHandler
    {
        private static readonly Dictionary<string, (int Status, string Title, string Detail)> ConstraintMessages = new()
        {
            ["users_email_key"] = (
                StatusCodes.Status409Conflict,
                "Email already registered",
                "An account with this email address already exists."),
            ["applications_student_id_opportunity_id_key"] = (
                StatusCodes.Status409Conflict,
                "Duplicate application",
                "You have already submitted an application for this opportunity."),
            ["skills_name_key"] = (
                StatusCodes.Status409Conflict,
                "Duplicate skill",
                "A skill with this name already exists."),
            ["certifications_name_key"] = (
                StatusCodes.Status409Conflict,
                "Duplicate certification",
                "A certification with this name already exists."),
            ["messages_check"] = (
                StatusCodes.Status400BadRequest,
                "Invalid message recipient",
                "Sender and recipient cannot be the same user."),
            ["events_check"] = (
                StatusCodes.Status400BadRequest,
                "Invalid event schedule",
                "Event end time must be after start time.")
        };

        public async ValueTask<bool> TryHandleAsync(
            HttpContext httpContext,
            Exception exception,
            CancellationToken cancellationToken)
        {
            var pgEx = FindPostgresException(exception);
            if (pgEx is null)
            {
                return false;
            }

            logger.LogWarning(
                pgEx,
                "PostgreSQL constraint error {SqlState} on table {Table} (Constraint: {Constraint})",
                pgEx.SqlState,
                pgEx.TableName,
                pgEx.ConstraintName);

            var (statusCode, title, detail) = MapPostgresError(pgEx);

            httpContext.Response.StatusCode = statusCode;

            var problemDetails = new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = detail,
                Instance = httpContext.Request.Path
            };

            if (environment.IsDevelopment())
            {
                problemDetails.Extensions["sqlState"] = pgEx.SqlState;
                problemDetails.Extensions["constraint"] = pgEx.ConstraintName;
            }

            return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
            {
                HttpContext = httpContext,
                Exception = exception,
                ProblemDetails = problemDetails
            });
        }

        private static PostgresException? FindPostgresException(Exception ex)
        {
            if (ex is DbUpdateException dbEx && dbEx.InnerException is PostgresException innerPg)
                return innerPg;

            return ex as PostgresException;
        }

        private static (int Status, string Title, string Detail) MapPostgresError(PostgresException pgEx)
        {
            if (!string.IsNullOrEmpty(pgEx.ConstraintName) &&
                ConstraintMessages.TryGetValue(pgEx.ConstraintName, out var custom))
            {
                return custom;
            }

            return pgEx.SqlState switch
            {
                PostgresErrorCodes.UniqueViolation => (
                    StatusCodes.Status409Conflict,
                    "Resource conflict",
                    $"A record with the same unique value already exists ({pgEx.ConstraintName ?? "unique constraint"})."),

                PostgresErrorCodes.ForeignKeyViolation => (
                    StatusCodes.Status400BadRequest,
                    "Invalid reference",
                    $"Referenced record does not exist or cannot be removed while in use ({pgEx.ConstraintName ?? "foreign key"})."),

                PostgresErrorCodes.CheckViolation => (
                    StatusCodes.Status400BadRequest,
                    "Validation rule violated",
                    $"One or more field values failed database validation ({pgEx.ConstraintName ?? "check constraint"})."),

                PostgresErrorCodes.NotNullViolation => (
                    StatusCodes.Status400BadRequest,
                    "Missing required field",
                    $"Column '{pgEx.ColumnName}' cannot be null."),

                _ => (
                    StatusCodes.Status500InternalServerError,
                    "Database error",
                    "An unexpected database error occurred while processing the request.")
            };
        }
    }

}
