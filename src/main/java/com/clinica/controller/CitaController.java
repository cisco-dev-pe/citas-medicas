package com.clinica.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.clinica.dto.CitaRequest;
import com.clinica.dto.CitaResponse;
import com.clinica.service.CitaService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/citas")
@RequiredArgsConstructor
public class CitaController {

    private final CitaService citaService;

    // LISTAR TODAS LAS CITAS
    @GetMapping
    public ResponseEntity<List<CitaResponse>> listarCitas() {

        return ResponseEntity.ok(citaService.listarCitas());
    }

    // BUSCAR CITA POR ID
    @GetMapping("/{id}")
    public ResponseEntity<CitaResponse> buscarCitaPorId(@PathVariable Long id) {

        return ResponseEntity.ok(citaService.buscarCitaPorId(id));
    }

    // REGISTRAR CITA
    @PostMapping
    public ResponseEntity<CitaResponse> registrarCita(
            @Valid @RequestBody CitaRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(citaService.registrarCita(request));
    }

    // ACTUALIZAR CITA
    @PutMapping("/{id}")
    public ResponseEntity<CitaResponse> actualizarCita(
            @PathVariable Long id,
            @Valid @RequestBody CitaRequest request) {

        return ResponseEntity.ok(citaService.actualizarCita(id, request));
    }

    // CANCELAR CITA
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelarCita(@PathVariable Long id) {

        citaService.cancelarCita(id);

        return ResponseEntity.noContent().build();
    }

    // LISTAR CITAS POR PACIENTE
    @GetMapping("/paciente/{pacienteId}")
    public ResponseEntity<List<CitaResponse>> listarPorPaciente(
            @PathVariable Long pacienteId) {

        return ResponseEntity.ok(citaService.listarPorPaciente(pacienteId));
    }

    // LISTAR CITAS POR MÉDICO
    @GetMapping("/medico/{medicoId}")
    public ResponseEntity<List<CitaResponse>> listarPorMedico(
            @PathVariable Long medicoId) {

        return ResponseEntity.ok(citaService.listarPorMedico(medicoId));
    }
}
