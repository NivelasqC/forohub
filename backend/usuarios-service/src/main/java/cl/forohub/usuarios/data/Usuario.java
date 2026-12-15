package cl.forohub.usuarios.data;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;

@Entity
@Table(name = "FOROHUB_USUARIOS", uniqueConstraints = @UniqueConstraint(columnNames = "EMAIL"))
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(name = "NOMBRE", nullable = false, length = 60) public String nombre;
    @Column(name = "EMAIL", nullable = false, unique = true, length = 120) public String email;
    @JsonIgnore
    @Column(name = "PASSWORD_HASH", nullable = false, length = 120) public String passwordHash;
    @Column(name = "ROL", nullable = false, length = 12) public String rol;
    @Column(name = "BIO", length = 250) public String bio;
    @Column(name = "FECHA", nullable = false) public LocalDateTime fecha;

    protected Usuario() {}
    public Usuario(String nombre, String email, String passwordHash, String rol, String bio) {
        this.nombre = nombre; this.email = email; this.passwordHash = passwordHash;
        this.rol = rol; this.bio = bio == null ? "" : bio; this.fecha = LocalDateTime.now();
    }
}
