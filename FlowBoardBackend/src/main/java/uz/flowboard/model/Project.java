package uz.flowboard.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "projects")
public class Project {
    @Id
    private String id;

    @Column(name = "project_key", nullable = false, unique = true, length = 16)
    private String key;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 800)
    private String description = "";

    @Column(nullable = false, length = 16)
    private String color = "#7c3aed";

    @Column(name = "owner_id", nullable = false, length = 64)
    private String ownerId;

    @JsonIgnore
    @Column(name = "task_seq", nullable = false)
    private int taskSeq = 0;

    @Column(name = "created_at", nullable = false, length = 40)
    private String createdAt;

    @Column(name = "updated_at", nullable = false, length = 40)
    private String updatedAt;

    public Project() {}

    public Project(String id, String key, String name, String description, String color, String ownerId, int taskSeq, String createdAt, String updatedAt) {
        this.id = id;
        this.key = key;
        this.name = name;
        this.description = description;
        this.color = color;
        this.ownerId = ownerId;
        this.taskSeq = taskSeq;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getOwnerId() { return ownerId; }
    public void setOwnerId(String ownerId) { this.ownerId = ownerId; }
    public int getTaskSeq() { return taskSeq; }
    public void setTaskSeq(int taskSeq) { this.taskSeq = taskSeq; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
