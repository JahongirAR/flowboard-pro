package uz.flowboard.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tasks")
public class Task {
    @Id
    private String id;

    @Column(name = "project_id", nullable = false, length = 64)
    private String projectId;

    @Column(name = "sprint_id", length = 64)
    private String sprintId;

    @Column(name = "task_key", nullable = false, unique = true, length = 32)
    private String key;

    @Column(nullable = false, length = 240)
    private String title;

    @Column(nullable = false, length = 4000)
    private String description = "";

    @Column(nullable = false, length = 24)
    private String status = "todo";

    @Column(nullable = false, length = 20)
    private String priority = "medium";

    @Column(nullable = false)
    private int position = 0;

    @Column(name = "assignee_id", length = 64)
    private String assigneeId;

    @Column(name = "reporter_id", nullable = false, length = 64)
    private String reporterId;

    @Column(name = "story_points", nullable = false)
    private int storyPoints = 2;

    @Column(name = "due_date", length = 20)
    private String dueDate;

    @Column(name = "labels_json", nullable = false, length = 1000)
    private String labelsJson = "[]";

    @Column(name = "subtasks_json", nullable = false, length = 8000)
    private String subtasksJson = "[]";

    @Column(name = "created_at", nullable = false, length = 40)
    private String createdAt;

    @Column(name = "updated_at", nullable = false, length = 40)
    private String updatedAt;

    public Task() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public String getSprintId() { return sprintId; }
    public void setSprintId(String sprintId) { this.sprintId = sprintId; }
    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }
    public String getAssigneeId() { return assigneeId; }
    public void setAssigneeId(String assigneeId) { this.assigneeId = assigneeId; }
    public String getReporterId() { return reporterId; }
    public void setReporterId(String reporterId) { this.reporterId = reporterId; }
    public int getStoryPoints() { return storyPoints; }
    public void setStoryPoints(int storyPoints) { this.storyPoints = storyPoints; }
    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    public String getLabelsJson() { return labelsJson; }
    public void setLabelsJson(String labelsJson) { this.labelsJson = labelsJson; }
    public String getSubtasksJson() { return subtasksJson; }
    public void setSubtasksJson(String subtasksJson) { this.subtasksJson = subtasksJson; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
