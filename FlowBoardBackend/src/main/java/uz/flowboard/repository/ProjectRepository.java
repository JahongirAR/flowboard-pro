package uz.flowboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.flowboard.model.Project;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, String> {
    boolean existsByKeyIgnoreCase(String key);
    List<Project> findAllByOrderByCreatedAtAsc();
}
