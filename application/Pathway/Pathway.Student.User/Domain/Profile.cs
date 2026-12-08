namespace Pathway.Student.User.Domain
{
    public class Profile
    {
        public Guid UserId { get; set; }
        public string? Major { get; set; }
        public string? DegreeLevel { get; set; }
        public DateOnly? GraduationDate { get; set; }
        public string? Location { get; set; }
        public string? Interests { get; set; }
        public string? CareerGoals { get; set; }
        public IList<WorkExperience>? WorkExperience { get; set; }
        public string? PreferredJobType { get; set; }
        public int DigestFrequencyDays { get; set; } = 14;
        public int SuggestionsPerDigest { get; set; } = 4;

        public User User { get; set; } = null!;

    }
}
