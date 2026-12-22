# Contributing to Logistics Master

Start with one workflow you can explain and reproduce. This repository collects projects at different maturity levels; it is not a single deployable application.

## Choose the right repository

| Your change concerns… | Where to start |
|---|---|
| This portfolio's navigation, descriptions, local snapshots or broken links | [Logistics-Master issues](https://github.com/phlppgdfry/Logistics-Master/issues/new/choose) |
| The current Terminal Operations Simulator | [Simulator source and issues](https://github.com/phlppgdfry/terminal-operating-system-sim) |
| The current PortPulse browser demo | [PortPulse source and issues](https://github.com/phlppgdfry/portpulse) |
| Another collected project | Read its folder README; check whether it links to a standalone repository before editing a snapshot. |

## Useful first contributions

- Try one demo and describe a specific step that was hard to understand, with the expected and observed behavior.
- Fix an inaccurate link or setup instruction after checking the actual destination or command.
- Explain one KPI's units, input assumptions or limitations, using the implementation as evidence.
- Propose a small regression test for behavior you can reproduce. Include synthetic input and the expected result.

Search existing issues before starting. For a larger feature or a change that spans projects, open a proposal explaining the user problem and smallest useful change first.

## Prepare a pull request

1. Keep the change in one project or one portfolio concern.
2. Read the affected project's README and local instructions. There is no universal install command for this collection.
3. Use synthetic data. Remove credentials, customer records and internal company material from examples and screenshots.
4. Run checks relevant to the changed project and `git diff --check`. State exact commands and results in the PR; clearly identify checks you could not run.
5. Explain what changes for a user, include reproduction steps for fixes and link the relevant issue if one exists.

Keep case studies and prototypes labelled as such. A simulated outcome is not evidence of a customer's production result. Read the [license](LICENSE.md) and [independence notice](DISCLAIMER.md) before reusing material; contributing does not change those terms.
