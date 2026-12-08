using System;
using System.Collections.Generic;
using System.Text;

namespace Pathway.Student.User.Domain
{
    public class WorkExperience
    {
        public int UserId { get; set; }
        public required string CompanyName { get; set; }
        public required string Role { get; set; }
        public DateOnly? BeginDate { get; set; }
        public DateOnly? EndDate { get; set; }
        public string? Summarize { get; set; }
        public Profile? Profile { get; set; }
    }
}
