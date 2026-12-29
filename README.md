# Kerr Flux

**Spin and precession in gravitational-wave fluxes from eccentric equatorial Kerr orbits**

Philip Youssef and GPT 6.3 Astra (AI collaborator) · Preprint for independent review · 29 December 2026

[Plain-language explanation and interactive orbit](https://phyous.github.io/kerr-flux/) · [Paper (PDF, 11 pages)](docs/paper.pdf) · [Download the verification package](https://phyous.github.io/kerr-flux/Kerr-verification.zip)

A small object travels around a spinning black hole. Its closest approach shifts from one lap to the next. What trace does that slower motion leave in the gravitational radiation?

We studied that question using classical general relativity, AI-assisted symbolic calculations and a separate fixed-spin wave calculation. **These are proposed analytical results awaiting independent review.** The calculations use the same underlying physics. Internal checks cannot establish priority, replace external replication or demonstrate a detectable signal.

## Two claims to test

1. **A candidate closed form for Eq. (B9).** [Castillo et al.](https://arxiv.org/abs/2611.30437v1) identify a gap in the leading-spin terms of the angular momentum flux at infinity. Our expression reproduces all ten published nonzero coefficients through e²⁰. Internal wave calculations agree on ten more through e⁴⁰, subject to the stated interpolation and rational reconstruction bounds.
2. **A proposed rule for when spin terms appear.** A logarithm of the precession harmonic predicts contributions one full post-Newtonian order earlier than an extrapolation of the local sequence. The first changes of order occur at q²¹v⁴¹ in angular momentum and q²³v⁴⁵ in energy. The rule concerns explicit spin powers at fixed eccentricity 0 < e < 1. Higher orders were tested in finite fields, with selected terms through v⁴⁵. The all-order identification remains conditional.

## Check it independently

**For a blind check**, calculate the signed e²² coefficient of the explicit q⁹v¹⁹ term inside the angular momentum flux brackets of [Eq. (B9)](https://arxiv.org/pdf/2611.30437#page=19) before opening the paper, results or code here. Include the outer minus sign. Use v = 1/√p and leave spin-dependent special functions separate.

The [verification guide](research/publication/README.md) describes the conventions, assumptions, input files, new tests and limitations. Start in the repository root with Python 3.11+, uv, C++17, shasum and Lean via elan installed.

```sh
cd research
shasum -a 256 -c SHA256SUMS
sh publication/run.sh
```

The regular suite recomputes derivations, verifies stored wave samples and runs orbit quadratures. To recompile the solver with higher cutoffs at four selected spins, use `sh publication/run.sh --stress`. For a full recomputation see [new batch replay](research/publication/replay.py) and [original sweeps](research/full/README.md). Lean checks selected algebraic identities. It does not certify the physical argument.

- [B9 calculation](research/publication/b9review/README.md) · [General rule](research/family/combined.md) · [Slow harmonic](research/soft/README.md)
- [Radial construction](research/publication/referee/README.md) · [Interpolation bounds](research/publication/bounds/README.md) · [Test log](research/publication/tests.log)
- [Forecast and criteria](research/publication/protocol.md) · [Coefficient functions](research/family/leading.json) · [TeX source](research/paper/verification.tex)

## Sources and provenance

This research builds on the spin-dependent fluxes of J. C. Castillo, C. Munna, Z. Nasipak, J. D. Brown and C. R. Evans, [arXiv:2611.30437](https://arxiv.org/abs/2611.30437), and the perturbation theory reviewed by [Sasaki and Tagoshi](https://arxiv.org/abs/gr-qc/0306120). The two unmodified tables in `research/data` are from the authors’ [UNC data release](https://github.com/UNC-Gravitational-Physics/EMRIs-Kerr-Eccentric-Equatorial-Null-Infinity-Fluxes/tree/09163036e4e7a119b6be7e4be0fef836955cd133) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [attribution and transcription notes](research/README.md#sources-and-data-rights). Newsreader and DM Sans are distributed under the SIL Open Font License with notices in [docs/fonts](docs/fonts).

The [archive](docs/Kerr-verification.zip) contains the same research files with its own checksums. The site lives under `docs/` and has no build step. All analytical work, code, checks and writing used substantial AI assistance. The inspiration from recent machine-checked mathematics was methodological. The physics derivation assumes no theorem from the Langlands program.
