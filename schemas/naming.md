# Subject-centric naming standard

## Principle

Name the subject, not the process used to reconstruct or deliver it. A case study identifies the complete visual phenomenon under investigation. A showcase presents that phenomenon, not the latest experiment, a single extracted mechanism, the harness, or an incidental word in the source. This standard applies to visual investigation, reconstruction and presentation throughout the library.

## Naming responsibilities

| Entity | Name describes |
| --- | --- |
| Case study | The complete observable visual phenomenon |
| Specimen | The independently executable visual or behavioral implementation |
| Showcase | The visual subject being presented |
| Primitive | The underlying computational mechanism |
| Swatch | The calibrated aesthetic or behavioral configuration |
| Composition | The combined visual or functional identity |
| Experiment | The hypothesis, intervention, comparison or refinement being tested |

Assess the whole reference, including its composition, motion, typography, geometry, color and relationships where applicable. Choose a concise descriptive name grounded in the dominant visual identity. Do not assume any individual mechanism defines the whole. For nonvisual subjects, apply the same distinction between the subject and the implementation process.

## Stable identity

Use the approved human-readable name in the case-study title, manifest name and subject-level showcase title. Derive a lowercase kebab-case slug for the canonical case directory and subject-level HTML filename. Use the existing resource-ID convention and retain established IDs independently of file paths. If a complete reconstructed specimen represents the same subject, use the same descriptive identity within its own resource kind; extracted partial specimens should instead describe their actual scope.

For example, a case titled Kinetic Editorial Typography uses the slug kinetic-editorial-typography and a subject-level showcase filename kinetic-editorial-typography.html. Set the assembly descriptor title and the visible presentation title consistently; a harness or presentation variant is a separate configuration choice. Optional variant qualifiers may distinguish multiple deliverables of the same subject when needed; they do not redefine the case. Generic technical filenames such as renderer.js, manifest.json and showcase.json remain appropriate for internal package roles.

Do not rename a case because an algorithm changes, a camera is refined, a new harness is selected, or another extraction is completed. Avoid labels such as refined, final, v2 or motion-recipes as the canonical subject identity. Such descriptors are valid in experiment records and versioned historical snapshots. A substantive change in the subject's scope may justify a separate case or an explicitly approved rename. Preserve references and aliases when renaming established resources.

## Provenance and discovery

Retain original source locators, filenames, hashes where available, former working titles and intermediate artifacts in the empirical record. They document acquisition and investigation history, not the canonical subject identity. Preserve rejected experiments and their evidence. Do not erase provenance to make names uniform.

The resource manifest remains the authoritative discovery record; regenerate derived indexes instead of manually editing them. Keep one canonical name per resource, with contextual aliases recorded in provenance or documentation where useful. Do not register a resource before its actual package exists.

## Agent procedure

1. Inspect the complete reference or subject and distinguish its observable identity from hypotheses about implementation.
2. Propose a descriptive subject name and slug; respect owner-approved names and resolve material ambiguity explicitly.
3. Apply the approved identity consistently to case documentation, the full-subject specimen, showcase title and generated filename as applicable.
4. Name extracted resources by their own mechanisms, configurations or functions; name experiments by their actual interventions.
5. Preserve the original filenames and working labels as provenance. Reuse existing canonical resources rather than deriving duplicates merely because a new case uses them.

This is a documentation and naming convention, not an additional execution gate or a requirement to register bespoke projects. It does not change the assembler, resource schema, lifecycle contract or Lattice governance.
