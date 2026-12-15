package cl.forohub.moderacion.data;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "FOROHUB_MODERACION")
public class AccionModeracion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 20) public String tipo;
    @Column(name = "RECURSO_ID", nullable = false) public Long referenciaId;
    @Column(nullable = false, length = 20) public String accion;
    @Column(nullable = false, length = 80) public String administrador;
    @Column(nullable = false) public LocalDateTime fecha;

    protected AccionModeracion() {}
    public AccionModeracion(String tipo, Long referenciaId, String accion, String administrador) {
        this.tipo=tipo; this.referenciaId=referenciaId; this.accion=accion;
        this.administrador=administrador; this.fecha=LocalDateTime.now();
    }
}
