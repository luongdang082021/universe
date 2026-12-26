---
id: body.dione.orbit
type: body
title: Orbit of Dione
lang: en
tags:
  - dione
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.dione
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1122.8
  mass_1e24_kg: 0.001095
  density_kg_m3: 1478
  distance_from_parent_1e6_km: 0.3777
  orbital_period_days: 2.736916
  orbital_eccentricity: 0.002
  orbital_inclination_deg: 0
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 377700
    e: 0.002
    w_deg: 116
    M_deg: 60.903528
    i_deg: 0
    node_deg: 0
    n_deg_day: 131.534930935
    papsis_yr: -11.698
    pnode_yr: 0
    pole_ra_deg: 40.6
    pole_dec_deg: 83.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0049
    max_frac_a: 0.00873
    tier: A
  synchronous_rotation: true
  rotation_period_h: 65.685984
---

# Orbit of Dione

Orbit of Dione around Saturn from JPL mean elements (semi-major axis 377,700 km, eccentricity 0.002, period 2.736916 days, inclination 0° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.5% of the orbital radius on average (max 0.9%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
