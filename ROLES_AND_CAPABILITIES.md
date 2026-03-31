# Platform Roles & Capabilities

## Role 1: Collaborator (same as myskills.orange)

**Identity:**  
- Holds one official HR Role.  
- Can be assigned to zero or one active Project at a time.  

**Capabilities:**  

### Profile Management
- CRUD personal details: name, contact info, experience, education.  
- Manage visibility settings (Public/Private) for profile, CV, and skills.  

### Skills Management
- Select skills from HR-approved master skills list (dropdown).  
- Set proficiency levels for each selected skill.  
- Remove skills they no longer want listed.  
- **Cannot** add new skills to the master list.  

### CV Upload & AI Interaction
- Upload CV → AI parses and extracts skills.  
- AI suggests additional skills (mapped to master list) for profile.  
- AI evaluates profile against internal Job Positions and Project Needs.  

### AI Recommendations
- Suggested training or courses to close skill gaps.  
- Recommended Job Positions or Project Roles that match their skills.  
- Highlight missing skills required for opportunities.  

### Project / Role Applications
- View open projects seeking skills they possess.  
- Apply to projects directly from AI recommendations.  
- Track application status if approved by HR/Staffing Manager.  

---

## Role 2: HR / Mobility Manager

**Identity:**  
- Combines HR and Resource/Staffing functions for simplicity.  
- Responsible for canonical data and staffing guidance.  

**Capabilities:**  

### Master Skills Management
- Create new skills, edit existing ones, or remove outdated skills.  
- Approve AI-suggested skills extracted from collaborators’ CVs.  
- Ensure consistency and standardization across the skills database.  

### Job Position Management
- Post company-wide Job Positions (e.g., “Cloud Architect”).  
- Edit or retire positions as needed.  
- Define required skills for each position.  

### Project / Mission Management
- Post specific Project Needs (e.g., “Project Orange Cyberdefense: 2 React devs, 6 months”).  
- Define required skills and duration for project roles.  
- Track project openings and current assignments.  

### AI-Powered Recommendations
- Use AI to identify best-fit collaborators for Job Positions or Project Needs.  
- Review skill gaps for suggested employees.  
- Approve assignment of collaborators to projects.  

### Application & Assignment Oversight
- Monitor collaborators’ applications for projects.  
- Approve or reject applications.  
- Optional: approve internal promotions based on AI suggestions.  

---

# Optional Roles – NOT IMPLEMENTED NOW (may be added later)

## Optional Role 3: Project Manager / Mentor

**Identity:**  
- A collaborator with authority over a project team.  

**Capabilities:**  

### Team Oversight
- View team members assigned to their project.  
- Monitor progress and skill utilization.  

### Project Role Definition
- Suggest skills needed for project-specific roles.  
- Can request collaborators for project roles (HR still approves).  

### Mentorship & Feedback
- Endorse skills or training for team members.  
- Provide qualitative feedback for AI to factor in future recommendations.  

**Notes:**  
- Inherits all collaborator capabilities.  
- Limited authority: cannot modify master skills table or job positions.  

---

## Optional Role 4: System Admin / Org Admin

**Identity:**  
- For platform maintenance and governance.  

**Capabilities:**  
- Manage all user accounts and roles.  
- Configure AI system settings and governance rules.  
- Full control over data privacy, logging, and audit.  
- Import/export master skills, positions, and project data.
