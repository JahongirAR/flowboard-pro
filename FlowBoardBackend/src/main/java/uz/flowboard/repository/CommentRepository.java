package uz.flowboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.flowboard.model.Comment;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, String> {
    List<Comment> findByTaskIdOrderByCreatedAtAsc(String taskId);
    long countByTaskId(String taskId);
    void deleteByTaskId(String taskId);
}
