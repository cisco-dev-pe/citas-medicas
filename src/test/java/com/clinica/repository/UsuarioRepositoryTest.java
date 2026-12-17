package com.clinica.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.clinica.entity.Usuario;

@SpringBootTest
@Transactional
class UsuarioRepositoryTest {

    @Autowired
    private UsuarioRepository usuarioRepository;

    private Usuario crearUsuario(String username) {
        Usuario usuario = new Usuario();
        usuario.setUsername(username);
        usuario.setPassword("hash-de-prueba");
        usuario.setRol("USER");
        return usuario;
    }

    @Test
    void deberiaInsertarUsuario() {
        Usuario guardado = usuarioRepository.save(crearUsuario("test_insertar"));

        assertNotNull(guardado.getId());
        assertEquals("test_insertar", guardado.getUsername());
    }

    @Test
    void deberiaActualizarUsuario() {
        Usuario guardado = usuarioRepository.save(crearUsuario("test_actualizar"));

        guardado.setRol("ADMIN");
        Usuario actualizado = usuarioRepository.save(guardado);

        assertEquals(guardado.getId(), actualizado.getId());
        assertEquals("ADMIN", actualizado.getRol());
    }

    @Test
    void deberiaEliminarUsuario() {
        Usuario guardado = usuarioRepository.save(crearUsuario("test_eliminar"));

        usuarioRepository.deleteById(guardado.getId());

        assertFalse(usuarioRepository.findById(guardado.getId()).isPresent());
    }

    @Test
    void deberiaListarUsuarios() {
        long cantidadInicial = usuarioRepository.count();
        usuarioRepository.save(crearUsuario("test_listar_1"));
        usuarioRepository.save(crearUsuario("test_listar_2"));

        List<Usuario> usuarios = usuarioRepository.findAll();

        assertEquals(cantidadInicial + 2, usuarios.size());
    }

    @Test
    void deberiaBuscarPorUsername() {
        usuarioRepository.save(crearUsuario("test_buscar"));

        assertTrue(usuarioRepository.findByUsername("test_buscar").isPresent());
    }
}