package com.clinica.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.clinica.dto.LoginRequest;
import com.clinica.dto.LoginResponse;
import com.clinica.dto.RegistroPacienteRequest;
import com.clinica.dto.RegistroUsuarioRequest;
import com.clinica.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/registro-paciente")
    public ResponseEntity<String> registrarPaciente(
            @Valid @RequestBody RegistroPacienteRequest request) {

        authService.registrarPaciente(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Cuenta del paciente creada correctamente");
    }

    @PostMapping("/registro-usuario")
    public ResponseEntity<Map<String, String>> registrarUsuario(
            @Valid @RequestBody RegistroUsuarioRequest request) {

        authService.registrarUsuario(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensaje", "Usuario creado correctamente"));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(authService.login(request));
    }
}