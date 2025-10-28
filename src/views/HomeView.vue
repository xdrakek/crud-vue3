<script setup lang="ts">
/**
 * Vista de inicio/dashboard
 */

import { onMounted } from 'vue'
import { useSolicitudStore, useAudienciaStore } from '@/store'
import BaseButton from '@/components/common/BaseButton.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const solicitudStore = useSolicitudStore()
const audienciaStore = useAudienciaStore()

onMounted(async () => {
  await Promise.all([
    solicitudStore.fetchSolicitudes(),
    audienciaStore.fetchAudiencias()
  ])
})

const navigateToSolicitudes = () => {
  router.push('/solicitudes')
}

const navigateToAudiencias = () => {
  router.push('/audiencias')
}
</script>

<template>
  <div class="home-view">
    <div class="home-view__hero">
      <h1 class="home-view__title">Sistema de Gestión de Audiencias</h1>
      <p class="home-view__subtitle">
        Gestiona solicitudes y audiencias de manera eficiente y organizada
      </p>
    </div>

    <div class="home-view__cards">
      <!-- Card de Solicitudes -->
      <div class="feature-card">
        <div class="feature-card__icon feature-card__icon--blue">
          📄
        </div>
        <h2 class="feature-card__title">Solicitudes</h2>
        <p class="feature-card__description">
          Administra todas las solicitudes de audiencias con diferentes estados y seguimiento completo.
        </p>
        <div class="feature-card__stats">
          <div class="stat-item">
            <span class="stat-item__label">Total</span>
            <span class="stat-item__value">{{ solicitudStore.totalSolicitudes }}</span>
          </div>
          <div class="stat-item stat-item--warning">
            <span class="stat-item__label">Pendientes</span>
            <span class="stat-item__value">{{ solicitudStore.solicitudesPendientes.length }}</span>
          </div>
          <div class="stat-item stat-item--success">
            <span class="stat-item__label">Aprobadas</span>
            <span class="stat-item__value">{{ solicitudStore.solicitudesAprobadas.length }}</span>
          </div>
        </div>
        <BaseButton
          variant="primary"
          full-width
          @click="navigateToSolicitudes"
        >
          Ver Solicitudes
        </BaseButton>
      </div>

      <!-- Card de Audiencias -->
      <div class="feature-card">
        <div class="feature-card__icon feature-card__icon--green">
          📅
        </div>
        <h2 class="feature-card__title">Audiencias</h2>
        <p class="feature-card__description">
          Gestiona el calendario de audiencias, marca como finalizadas y mantén un registro completo.
        </p>
        <div class="feature-card__stats">
          <div class="stat-item">
            <span class="stat-item__label">Total</span>
            <span class="stat-item__value">{{ audienciaStore.totalAudiencias }}</span>
          </div>
          <div class="stat-item stat-item--warning">
            <span class="stat-item__label">Pendientes</span>
            <span class="stat-item__value">{{ audienciaStore.audienciasPendientes.length }}</span>
          </div>
          <div class="stat-item stat-item--success">
            <span class="stat-item__label">Finalizadas</span>
            <span class="stat-item__value">{{ audienciaStore.audienciasFinalizadas.length }}</span>
          </div>
        </div>
        <BaseButton
          variant="success"
          full-width
          @click="navigateToAudiencias"
        >
          Ver Audiencias
        </BaseButton>
      </div>
    </div>

    <div class="home-view__features">
      <h2 class="section-title">Características Principales</h2>
      <div class="features-grid">
        <div class="feature-item">
          <div class="feature-item__icon">✓</div>
          <h3>CRUD Completo</h3>
          <p>Crear, leer, actualizar y eliminar registros de forma intuitiva</p>
        </div>
        <div class="feature-item">
          <div class="feature-item__icon">✓</div>
          <h3>Validación de Datos</h3>
          <p>Formularios con validación en tiempo real para integridad de datos</p>
        </div>
        <div class="feature-item">
          <div class="feature-item__icon">✓</div>
          <h3>Responsive Design</h3>
          <p>Interfaz adaptable a cualquier dispositivo y tamaño de pantalla</p>
        </div>
        <div class="feature-item">
          <div class="feature-item__icon">✓</div>
          <h3>Gestión de Estados</h3>
          <p>Control de estados de solicitudes y audiencias en tiempo real</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.home-view__hero {
  text-align: center;
  margin-bottom: 3rem;
  padding: 3rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 1rem;
  color: white;
}

.home-view__title {
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0 0 1rem 0;
}

.home-view__subtitle {
  font-size: 1.25rem;
  opacity: 0.9;
  margin: 0;
}

.home-view__cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.feature-card {
  background-color: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.feature-card__icon {
  width: 4rem;
  height: 4rem;
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 1rem;
  margin-bottom: 1.5rem;
}

.feature-card__icon--blue {
  background-color: #dbeafe;
}

.feature-card__icon--green {
  background-color: #d1fae5;
}

.feature-card__title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  color: #111827;
}

.feature-card__description {
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.feature-card__stats {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.stat-item {
  flex: 1;
  text-align: center;
  padding: 1rem;
  background-color: #f9fafb;
  border-radius: 0.5rem;
}

.stat-item__label {
  display: block;
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
}

.stat-item__value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
}

.stat-item--warning .stat-item__value {
  color: #f59e0b;
}

.stat-item--success .stat-item__value {
  color: #10b981;
}

.home-view__features {
  margin-top: 4rem;
}

.section-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 2rem;
  color: #111827;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.feature-item {
  text-align: center;
  padding: 1.5rem;
}

.feature-item__icon {
  width: 3rem;
  height: 3rem;
  margin: 0 auto 1rem;
  background-color: #10b981;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
}

.feature-item h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: #111827;
}

.feature-item p {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .home-view {
    padding: 1rem;
  }

  .home-view__title {
    font-size: 1.75rem;
  }

  .home-view__subtitle {
    font-size: 1rem;
  }

  .home-view__cards {
    grid-template-columns: 1fr;
  }
}
</style>
