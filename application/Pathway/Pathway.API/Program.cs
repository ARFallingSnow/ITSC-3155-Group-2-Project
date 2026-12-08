using Pathway.Credentials;
using Pathway.Engagement;
using Pathway.Opportunities;
using Pathway.Shared.Api;
using Pathway.Student.User;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("PathwayDb")
    ?? throw new InvalidOperationException("Connection string 'PathwayDb' is not configured.");

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        context.ProblemDetails.Extensions["traceId"] = context.HttpContext.TraceIdentifier;
    };
});
builder.Services.AddExceptionHandler<PostgresExceptionHandler>();

// Register Service Class Library Modules
builder.Services.AddStudentUserModule(connectionString);
builder.Services.AddOpportunitiesModule(connectionString);
builder.Services.AddEngagementModule(connectionString);
builder.Services.AddCredentialsModule(connectionString);

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// Map Vertical Slice Endpoints
app.MapStudentUserEndpoints();
app.MapOpportunitiesEndpoints();
app.MapEngagementEndpoints();
app.MapCredentialsEndpoints();

app.Run();
