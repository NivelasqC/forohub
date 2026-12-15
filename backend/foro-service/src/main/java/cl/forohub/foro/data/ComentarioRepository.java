package cl.forohub.foro.data;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComentarioRepository extends JpaRepository<Comentario, Long> {
    List<Comentario> findByTemaId(Long temaId);
    void deleteByTemaId(Long temaId);
}
