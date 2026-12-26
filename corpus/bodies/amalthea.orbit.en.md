---
id: body.amalthea.orbit
type: body
title: Orbit of Amalthea
lang: en
tags:
  - amalthea
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.jupiter
  - body.amalthea
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 167
  mass_1e24_kg: 0.000002466
  density_kg_m3: 1011
  distance_from_parent_1e6_km: 0.1814
  orbital_period_days: 0.499918
  orbital_eccentricity: 0.003
  orbital_inclination_deg: 0.4
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 181400
    e: 0.003
    w_deg: 180.1
    M_deg: 40.565858
    i_deg: 0.4
    node_deg: 282.9
    n_deg_day: 720.231716648
    papsis_yr: 0.196
    pnode_yr: -0.393
    pole_ra_deg: 268.1
    pole_dec_deg: 64.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00645
    max_frac_a: 0.0125
    tier: A
  synchronous_rotation: true
  rotation_period_h: 11.998032
---

# Orbit of Amalthea

Orbit of Amalthea around Jupiter from JPL mean elements (semi-major axis 181,400 km, eccentricity 0.003, period 0.499918 days, inclination 0.4° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.6% of the orbital radius on average (max 1.3%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
