package cl.forohub.foro.data;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "FOROHUB_COMENTARIOS")
public class Comentario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false) public Long temaId;
    @Column(nullable = false) public Long autorId;
    @Column(nullable = false, length = 60) public String autor;
    @Column(nullable = false, length = 1000) public String contenido;
    @Column(nullable = false) public LocalDateTime fecha;
    @Column(nullable = false) public boolean oculto;

    protected Comentario() {}
    public Comentario(Long temaId, Long autorId, String autor, String contenido) {
        this.temaId=temaId; this.autorId=autorId; this.autor=autor;
        this.contenido=contenido; this.fecha=LocalDateTime.now(); this.oculto=false;
    }
}
