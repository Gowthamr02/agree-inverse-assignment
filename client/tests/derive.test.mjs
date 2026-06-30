/**
 * Formula tests for the UI Field Mapping. Run with: npm test (from client/).
 * Pure functions, no DOM or network — fast and deterministic.
 */
import assert from 'node:assert';
import {
  vpd, stomatalConductance, nitrogenAbsorption, phosphorousAbsorption,
  potassiumAbsorption, waterStress, temperatureStress, nutrientStress,
  lightStress, activeGrowthDuration, evapotranspiration, pctChange, buildDashboard,
} from '../src/utils/derive.js';

const approx = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
let n = 0;
const ok = (name, cond) => { assert.ok(cond, name); n++; };

ok('VPD example (CT 36.7, CH 47.1) in kPa range', (() => { const v = vpd({ CT: 36.7, CH: 47.1 }); return v > 2 && v < 4; })());
ok('stomatal clamps high <=100', stomatalConductance({ CT: 15, CH: 95 }) <= 100);
ok('stomatal clamps low >=0', stomatalConductance({ CT: 45, CH: 20 }) >= 0);

ok('N abs 100/200 = 50%', approx(nitrogenAbsorption({ N: 100 }), 50));
ok('P abs 50/100 = 50%', approx(phosphorousAbsorption({ P: 50 }), 50));
ok('K abs 125/250 = 50%', approx(potassiumAbsorption({ K: 125 }), 50));

ok('water stress = 100-SM', approx(waterStress({ SM: 30 }), 70));
ok('temp stress 100 at ST=45', approx(temperatureStress({ ST: 45 }), 100));
ok('temp stress 0 at ST=15', approx(temperatureStress({ ST: 15 }), 0));
ok('nutrient stress 0 at EC>=2', approx(nutrientStress({ EC: 3 }), 0));
ok('nutrient stress 100 at EC=0', approx(nutrientStress({ EC: 0 }), 100));
ok('light stress 0 at par>=400', approx(lightStress({ par: 800 }), 0));
ok('light stress 100 at par=0', approx(lightStress({ par: 0 }), 100));
ok('growth avg of full inputs = 100', approx(activeGrowthDuration({ SM: 100, N: 200, P: 100, K: 250 }), 100));

ok('pctChange +10%', approx(pctChange(110, 100), 10));
ok('pctChange -10%', approx(pctChange(90, 100), -10));
ok('pctChange safe on zero prev', pctChange(5, 0) === 0);

ok('ET zero when CT flat', approx(evapotranspiration([{ CT: 30 }, { CT: 30 }]), 0));
ok('ET positive with spread', evapotranspiration([{ CT: 25 }, { CT: 35 }]) > 0);

const hist = [
  { CO2: 500, WS: 1, par: 300, CT: 30, CH: 50, N: 100, P: 50, K: 125, ST: 30, SM: 60, EC: 1, Ph: 6 },
  { CO2: 550, WS: 2, par: 350, CT: 32, CH: 55, N: 120, P: 60, K: 150, ST: 32, SM: 55, EC: 1.2, Ph: 6.1 },
];
const d = buildDashboard(hist);
ok('5 plant params', d.plantParameters.length === 5);
ok('6 env factors', d.environmentFactors.length === 6);
ok('CO2 trend +10% (500->550)', approx(d.environmentFactors[0].delta, 10));
ok('CO2 direction up', d.environmentFactors[0].direction === 'up');
ok('buildDashboard null on empty history', buildDashboard([]) === null);

console.log(`\nclient: all ${n} formula assertions passed`);
