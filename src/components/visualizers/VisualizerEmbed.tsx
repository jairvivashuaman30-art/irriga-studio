import React from 'react';
import type { VisualizerId } from '../../types/irrigation';
import { SoilPhaseCubeVisualizer } from './SoilPhaseCubeVisualizer';
import { RetentionCurveVisualizer } from './RetentionCurveVisualizer';
import { WaterQualityDiagramVisualizer } from './WaterQualityDiagramVisualizer';
import { WettingBulbAndCUVisualizer } from './WettingBulbAndCUVisualizer';
import { FertigationTankMixerVisualizer } from './FertigationTankMixerVisualizer';

export interface VisualizerMeta {
  id: VisualizerId;
  title: string;
  unitLabel: string;
  engineLabel: string;
  description: string;
}

export const VISUALIZERS_CATALOG: VisualizerMeta[] = [
  {
    id: 'water-quality-diagram',
    title: 'Diagrama Calidad de Agua (FAO-29 vs. USSL)',
    unitLabel: 'Unidad I',
    engineLabel: 'waterQuality.ts',
    description: 'Contrasta el efecto floculante de las sales entre FAO-29 y USSL 1954 moviendo CEa y RAS en vivo.',
  },
  {
    id: 'wetting-bulb-cu',
    title: 'Bulbo Húmedo y Mapa de Uniformidad 4×4',
    unitLabel: 'Unidad II',
    engineLabel: 'uniformityBulb.ts',
    description: 'Simula traslape entre goteros (Karmeli/Keller) y calcula CU, DE y CV% en una grilla 4×4 editable.',
  },
  {
    id: 'soil-phase-cube',
    title: 'Cubo Trifásico del Suelo',
    unitLabel: 'Unidad III',
    engineLabel: 'soilPhysics.ts',
    description: 'Visualiza Sólidos, Agua (θv) y Aire (Ea) proporcionalmente con alerta automática de anoxia (<12%).',
  },
  {
    id: 'retention-curve',
    title: 'Curva Característica de Humedad (bar / pF)',
    unitLabel: 'Unidad III',
    engineLabel: 'unitConverter.ts + waterPotential.ts',
    description: 'Compara 4 texturas + ejemplo del curso en eje lineal o pF con clases de poros y cavitación >80 cb.',
  },
  {
    id: 'fertigation-tank-mixer',
    title: 'Mezclador de Fertirriego (Tanques A / B / C)',
    unitLabel: 'Unidad IV',
    engineLabel: 'fertigation.ts',
    description: 'Detecta incompatibilidades de precipitación (CaSO₄ / fosfatos), asigna tanques y grafica solubilidad e índice salino.',
  },
];

export const VisualizerEmbed: React.FC<{ id: VisualizerId }> = ({ id }) => {
  switch (id) {
    case 'soil-phase-cube':
      return <SoilPhaseCubeVisualizer />;
    case 'retention-curve':
      return <RetentionCurveVisualizer />;
    case 'water-quality-diagram':
      return <WaterQualityDiagramVisualizer />;
    case 'wetting-bulb-cu':
      return <WettingBulbAndCUVisualizer />;
    case 'fertigation-tank-mixer':
      return <FertigationTankMixerVisualizer />;
  }
};
