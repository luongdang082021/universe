---
id: body.umbriel.orbit
type: body
title: Orbit of Umbriel
lang: en
tags:
  - umbriel
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.uranus
  - body.umbriel
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1169.4
  mass_1e24_kg: 0.001275
  density_kg_m3: 1523
  distance_from_parent_1e6_km: 0.26599
  orbital_period_days: 4.144177
  orbital_eccentricity: 0.004
  orbital_inclination_deg: 0.1
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 265986
    e: 0.004
    w_deg: 183.4
    M_deg: 245.56554
    i_deg: 0.1
    node_deg: 174.8
    n_deg_day: 87.1311254941
    papsis_yr: -64.126
    pnode_yr: -129.945
    pole_ra_deg: 257.311
    pole_dec_deg: -15.175
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00763
    max_frac_a: 0.015
    tier: A
  synchronous_rotation: true
  rotation_period_h: 99.460248
---

# Orbit of Umbriel

Orbit of Umbriel around Uranus from JPL mean elements (semi-major axis 265,986 km, eccentricity 0.004, period 4.144177 days, inclination 0.1° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.8% of the orbital radius on average (max 1.5%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
