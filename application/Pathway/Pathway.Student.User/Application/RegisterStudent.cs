using Pathway.Student.User.Persistence;

namespace Pathway.Student.User.Application
{
    public record RegisterUserCommand(string Email, string DisplayName, string? Major = null);

    internal class RegisterStudent(StudentDbContext db)
    {
        public async Task<User.Domain.User> ExecuteAsync(RegisterUserCommand cmd, CancellationToken ct)
        {

            var user = new Domain.User
            {
                Email = cmd.Email.Trim().ToLowerInvariant(),
                DisplayName = cmd.DisplayName.Trim(),
            };


            db.Users.Add(user);
            await db.SaveChangesAsync(ct);
            return user;
        }
    }
}
