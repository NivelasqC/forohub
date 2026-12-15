package cl.forohub.foro.data;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "FOROHUB_TEMAS")
public class Tema {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 100) public String titulo;
    @Column(nullable = false, length = 3000) public String contenido;
    @Column(nullable = false, length = 30) public String categoria;
    @Column(nullable = false) public Long autorId;
    @Column(nullable = false, length = 60) public String autor;
    @Column(nullable = false) public LocalDateTime fecha;
    @Column(nullable = false) public boolean oculto;
    @Column(nullable = false) public boolean destacado;
    @Column(nullable = false) public int vistas;

    protected Tema() {}
    public Tema(String titulo, String contenido, String categoria, Long autorId, String autor) {
        this.titulo=titulo; this.contenido=contenido; this.categoria=categoria;
        this.autorId=autorId; this.autor=autor; this.fecha=LocalDateTime.now();
        this.oculto=false; this.destacado=false; this.vistas=0;
    }
}
