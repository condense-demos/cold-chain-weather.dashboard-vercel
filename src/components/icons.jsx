import { CloudLightning, Wind, CloudRain, Sun, CloudFog, Snowflake, ThermometerCold, Cloud } from '@phosphor-icons/react';
import { HAZARD } from '../lib/format.js';

const MAP = { THUNDERSTORM: CloudLightning, HIGH_WIND: Wind, HEAVY_RAIN: CloudRain, HEAT: Sun, FOG: CloudFog, FREEZING: ThermometerCold, SNOW: Snowflake };

export const HazardIcon = ({ type, size = 18, color, weight = 'regular', className }) => {
  const I = MAP[type] ?? Cloud;
  return <I size={size} weight={weight} color={color ?? HAZARD[type]?.color} className={className} aria-hidden />;
};
