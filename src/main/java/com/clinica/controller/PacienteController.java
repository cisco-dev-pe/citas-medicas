package com.clinica.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.clinica.dto.PacienteRequest;
import com.clinica.dto.PacienteResponse;
import com.clinica.service.PacienteService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/pacientes")
@RequiredArgsConstructor
public class PacienteController {

    private final PacienteService pacienteService;

    // LISTAR PACIENTES
    @GetMapping
    public ResponseEntity<List<PacienteResponse>> listarPacientes() {

        return ResponseEntity.ok(pacienteService.listarPacientes());
    }

    // BUSCAR PACIENTE POR ID
    @GetMapping("/{id}")
    public ResponseEntity<PacienteResponse> buscarPacientePorId(@PathVariable Long id) {

        return ResponseEntity.ok(pacienteService.buscarPacientePorId(id));
    }

    // REGISTRAR PACIENTE
    @PostMapping
    public ResponseEntity<PacienteResponse> registrarPaciente(
            @Valid @RequestBody PacienteRequest request) { 

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pacienteService.registrarPaciente(request));
    }

    // ACTUALIZAR PACIENTE
    @PutMapping("/{id}")
    public ResponseEntity<PacienteResponse> actualizarPaciente(
            @PathVariable Long id,
           @Valid @RequestBody PacienteRequest request) {

        return ResponseEntity.ok(pacienteService.actualizarPaciente(id, request));
    }

    // ELIMINAR PACIENTE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarPaciente(@PathVariable Long id) {

        pacienteService.eliminarPaciente(id);

        return ResponseEntity.noContent().build();
    }
}
