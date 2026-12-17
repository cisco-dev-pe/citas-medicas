package com.clinica.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.clinica.dto.PacienteRequest;
import com.clinica.dto.PacienteResponse;
import com.clinica.entity.Paciente;
import com.clinica.repository.PacienteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PacienteService {

    private final PacienteRepository pacienteRepository;

    @Transactional(readOnly = true)
    public List<PacienteResponse> listarPacientes() {

        return pacienteRepository.findByActivoTrue()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }
    // BUSCAR PACIENTE POR ID
    @Transactional(readOnly = true)
    public PacienteResponse buscarPacientePorId(Long id) {

        Paciente paciente = obtenerPaciente(id);

        return convertirAResponse(paciente);
    }

    // REGISTRAR PACIENTE
    public PacienteResponse registrarPaciente(PacienteRequest request) {

        Paciente paciente = new Paciente();

        aplicarDatos(paciente, request);

        paciente.setActivo(true);

        Paciente pacienteGuardado = pacienteRepository.save(paciente);

        return convertirAResponse(pacienteGuardado);
    }

    // ACTUALIZAR PACIENTE
    public PacienteResponse actualizarPaciente(Long id, PacienteRequest request) {

        Paciente paciente = obtenerPaciente(id);

        aplicarDatos(paciente, request);

        Paciente pacienteActualizado = pacienteRepository.save(paciente);

        return convertirAResponse(pacienteActualizado);
    }

    // ELIMINAR PACIENTE
    public void eliminarPaciente(Long id) {

        Paciente paciente = obtenerPaciente(id);

        paciente.setActivo(false);

        pacienteRepository.save(paciente);
    }
    // OBTENER PACIENTE O LANZAR ERROR
    private Paciente obtenerPaciente(Long id) {

        return pacienteRepository.findById(id)
                .filter(Paciente::getActivo)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró el paciente activo con ID: " + id));
    }

    // APLICAR DATOS DEL REQUEST A LA ENTIDAD
    private void aplicarDatos(Paciente paciente, PacienteRequest request) {

        paciente.setNombres(request.getNombres());
        paciente.setApellidos(request.getApellidos());
        paciente.setEdad(request.getEdad());
        paciente.setFechaNacimiento(request.getFechaNacimiento());
        paciente.setNumero(request.getNumero());
        paciente.setDireccion(request.getDireccion());
    }

    // CONVERTIR ENTIDAD A RESPONSE
    private PacienteResponse convertirAResponse(Paciente paciente) {

        return new PacienteResponse(
                paciente.getId(),
                paciente.getNombres(),
                paciente.getApellidos(),
                paciente.getEdad(),
                paciente.getFechaNacimiento(),
                paciente.getNumero(),
                paciente.getDireccion()
        );
    }
}