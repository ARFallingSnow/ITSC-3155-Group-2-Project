using System;
using System.Collections.Generic;
using System.Text;

namespace Pathway.Engagement.Domain
{
    public class CampusEvent
    {
        public Guid Id { get; set; }
        public Guid CreatedBy { get; set; }
        public Guid? CompanyId { get; set; }
        public required string Title { get; set; }
        public required string EventType { get; set; }
        public string? Location { get; set; }
        public DateTimeOffset StartsAt { get; set; }
        public DateTimeOffset EndsAt { get; set; }
    }
}
