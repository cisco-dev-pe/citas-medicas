package com.clinica.config;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.clinica.entity.Usuario;
import com.clinica.repository.UsuarioRepository;
import com.clinica.security.JwtAuthenticationFilter;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:4200", "http://127.0.0.1:4200"));

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
            List.of("Authorization", "Content-Type")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )

            .authorizeHttpRequests(auth -> auth

                // Login público
                .requestMatchers("/api/auth/login", "/error").permitAll()

                // Registro de pacientes y usuarios exclusivo de ADMIN
                .requestMatchers("/api/auth/registro-paciente", "/api/auth/registro-usuario").hasRole("ADMIN")

                // Consultar médicos
                .requestMatchers(
                    org.springframework.http.HttpMethod.GET,
                    "/api/medicos/**"
                ).hasAnyRole("USER", "ADMIN")

                // Administrar médicos
                .requestMatchers("/api/medicos/**").hasRole("ADMIN")

                // Administrar pacientes
                .requestMatchers("/api/pacientes/**").hasRole("ADMIN")

                // Consultar todas las citas: ADMIN
                .requestMatchers(
                    org.springframework.http.HttpMethod.GET,
                    "/api/citas"
                ).hasRole("ADMIN")

                // Consultar citas por médico: ADMIN
                .requestMatchers(
                    org.springframework.http.HttpMethod.GET,
                    "/api/citas/medico/**"
                ).hasRole("ADMIN")

                // Consultar citas por paciente
                .requestMatchers(
                    org.springframework.http.HttpMethod.GET,
                    "/api/citas/paciente/**"
                ).hasAnyRole("USER", "ADMIN")

                // Consultar una cita individual
                .requestMatchers(
                    org.springframework.http.HttpMethod.GET,
                    "/api/citas/**"
                ).hasAnyRole("USER", "ADMIN")

                // Registrar, modificar y cancelar citas
                .requestMatchers("/api/citas/**").hasAnyRole("USER", "ADMIN")

                // Cualquier otra ruta requiere autenticación
                .anyRequest().authenticated()
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    public CommandLineRunner initAdmin(UsuarioRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (repo.findByUsername("admin").isEmpty()) {
                Usuario admin = new Usuario();
                admin.setUsername("admin");
                admin.setPassword(encoder.encode("Admin12345!"));
                admin.setRol("ADMIN");
                repo.save(admin);
                System.out.println(">>> ADMIN CREADO OK: admin / Admin12345! <<<");
            }
        };
    }
}