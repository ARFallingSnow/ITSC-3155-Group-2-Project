erDiagram
	student_profiles }o--|| users : references
	companies }o--|| users : references
	companies }o--|| users : references
	opportunities }o--|| companies : references
	opportunities }o--|| users : references
	applications }o--|| student_profiles : references
	applications }o--|| opportunities : references
	student_skills }o--|| student_profiles : references
	student_skills }o--|| skills : references
	opportunity_skills }o--|| opportunities : references
	opportunity_skills }o--|| skills : references
	student_certifications }o--|| student_profiles : references
	student_certifications }o--|| certifications : references
	student_certifications }o--|| users : references
	courses }o--|| users : references
	courses }o--|| certifications : references
	course_skills }o--|| courses : references
	course_skills }o--|| skills : references
	events }o--|| users : references
	events }o--|| companies : references
	notifications }o--|| users : references
	notifications }o--|| applications : references
	messages }o--|| users : references
	messages }o--|| users : references

	users {
		UUID id
		VARCHAR(255) email
		VARCHAR(150) display_name
		VARCHAR(20) role
		TIMESTAMPTZ created_at
	}

	student_profiles {
		UUID user_id
		VARCHAR(150) major
		VARCHAR(80) degree_level
		DATE graduation_date
		VARCHAR(200) location
		TEXT interests
		TEXT career_goals
		TEXT work_experience
		VARCHAR(20) preferred_job_type
		INTEGER digest_frequency_days
		INTEGER suggestions_per_digest
	}

	companies {
		UUID id
		VARCHAR(200) name
		VARCHAR(150) industry
		TEXT description
		TEXT company_values
		TEXT website
		UUID owner_user_id
		VARCHAR(20) approval_status
		UUID approved_by
		TIMESTAMPTZ created_at
	}

	opportunities {
		UUID id
		UUID company_id
		UUID posted_by
		VARCHAR(200) title
		TEXT description
		VARCHAR(20) job_type
		VARCHAR(150) field
		VARCHAR(80) degree_level
		VARCHAR(200) location
		VARCHAR(20) status
		DATE application_deadline
		TIMESTAMPTZ created_at
	}

	applications {
		UUID id
		UUID student_id
		UUID opportunity_id
		VARCHAR(25) status
		TIMESTAMPTZ applied_at
		TIMESTAMPTZ updated_at
	}

	skills {
		UUID id
		VARCHAR(150) name
		VARCHAR(10) skill_type
	}

	student_skills {
		UUID student_id
		BIGINT skill_id
		VARCHAR(20) proficiency
		TEXT evidence_url
		TIMESTAMPTZ verified_at
	}

	opportunity_skills {
		UUID opportunity_id
		BIGINT skill_id
		BOOLEAN required
	}

	certifications {
		UUID id
		VARCHAR(200) name
		VARCHAR(200) issuing_organization
	}

	student_certifications {
		UUID id
		UUID student_id
		BIGINT certification_id
		TEXT evidence_url
		DATE earned_on
		DATE expires_on
		UUID verified_by
		TIMESTAMPTZ verified_at
	}

	courses {
		UUID id
		UUID provider_user_id
		VARCHAR(200) title
		TEXT description
		TEXT course_url
		BIGINT certification_id
		TIMESTAMPTZ created_at
	}

	course_skills {
		UUID course_id
		BIGINT skill_id
	}

	events {
		UUID id
		UUID created_by
		UUID company_id
		VARCHAR(200) title
		VARCHAR(30) event_type
		VARCHAR(200) location
		TIMESTAMPTZ starts_at
		TIMESTAMPTZ ends_at
	}

	notifications {
		UUID id
		UUID recipient_id
		UUID application_id
		TEXT message
		BOOLEAN is_read
		TIMESTAMPTZ created_at
	}

	messages {
		UUID id
		UUID sender_id
		UUID recipient_id
		TEXT body
		TIMESTAMPTZ sent_at
	}