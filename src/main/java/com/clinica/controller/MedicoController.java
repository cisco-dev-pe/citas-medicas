package com.clinica.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.clinica.dto.MedicoRequest;
import com.clinica.dto.MedicoResponse;
import com.clinica.service.MedicoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/medicos")
@RequiredArgsConstructor
public class MedicoController {

    private final MedicoService medicoService;

    // LISTAR TODOS LOS MÉDICOS
    @GetMapping
    public ResponseEntity<List<MedicoResponse>> listar() {
        return ResponseEntity.ok(medicoService.listar());
    }

    // BUSCAR MÉDICO POR ID
    @GetMapping("/{id}")
    public ResponseEntity<MedicoResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(medicoService.buscarPorId(id));
    }

    // REGISTRAR MÉDICO
    @PostMapping
    public ResponseEntity<MedicoResponse> registrar(
            @Valid @RequestBody MedicoRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(medicoService.registrar(request));
    }

    // ACTUALIZAR MÉDICO
    @PutMapping("/{id}")
    public ResponseEntity<MedicoResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody MedicoRequest request) {

        return ResponseEntity.ok(medicoService.actualizar(id, request));
    }

    // ACTIVAR MÉDICO
    @PatchMapping("/{id}/activar")
    public ResponseEntity<MedicoResponse> activar(@PathVariable Long id) {
        return ResponseEntity.ok(medicoService.activar(id));
    }

    // DESACTIVAR MÉDICO (borrado lógico)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        medicoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}