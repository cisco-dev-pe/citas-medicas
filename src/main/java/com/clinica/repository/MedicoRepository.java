package com.clinica.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.clinica.entity.Medico;

public interface MedicoRepository extends JpaRepository<Medico, Long> {
    boolean existsByCmp(String cmp);
    boolean existsByCorreo(String correo);
    boolean existsByCmpAndIdNot(String cmp, Long id);
    boolean existsByCorreoAndIdNot(String correo, Long id);
}
