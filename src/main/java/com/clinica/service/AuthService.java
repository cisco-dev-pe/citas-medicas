package com.clinica.service;
import com.clinica.security.JwtService;
import com.clinica.dto.RegistroPacienteRequest;
import com.clinica.entity.Paciente;
import com.clinica.repository.PacienteRepository;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.clinica.dto.LoginRequest;
import com.clinica.dto.LoginResponse;
import com.clinica.dto.RegistroRequest;
import com.clinica.dto.RegistroUsuarioRequest;
import com.clinica.entity.Usuario;
import com.clinica.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PacienteRepository pacienteRepository;

    public void registrar(RegistroRequest request) {
        if (usuarioRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new IllegalArgumentException("El usuario ya existe");
        }
        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setRol("USER");
        usuarioRepository.save(usuario);
    }
    
    public void registrarPaciente(RegistroPacienteRequest request) {

        // Comprobar que el username no exista
        if (usuarioRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new IllegalArgumentException("El usuario ya existe");
        }

        if (usuarioRepository.existsByPacienteId(request.getPacienteId())) {
            throw new IllegalArgumentException("El paciente ya tiene una cuenta de acceso");
        }

        // Buscar al paciente activo
        Paciente paciente = pacienteRepository.findById(request.getPacienteId())
                .filter(Paciente::getActivo)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró el paciente activo"));

        // Crear usuario
        Usuario usuario = new Usuario();

        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));

        // Asignar rol automáticamente
        usuario.setRol("USER");

        // Vincular usuario con paciente
        usuario.setPaciente(paciente);

        usuarioRepository.save(usuario);
    }

    public void registrarUsuario(RegistroUsuarioRequest request) {

        String username = request.getUsername().trim();

        if (usuarioRepository.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("El usuario ya existe");
        }

        Usuario usuario = new Usuario();

        usuario.setUsername(username);
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setRol(request.getRol());

        usuarioRepository.save(usuario);
    }

    public LoginResponse login(LoginRequest request) {

        Usuario usuario = usuarioRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Usuario o contraseña incorrectos"));

        if (!passwordEncoder.matches(request.getPassword(), usuario.getPassword())) {
            throw new BadCredentialsException("Usuario o contraseña incorrectos");
        }

        String token = jwtService.generarToken(usuario);

        return new LoginResponse(
                "Login exitoso",
                usuario.getUsername(),
                usuario.getRol(),
                token
        );
    }
}