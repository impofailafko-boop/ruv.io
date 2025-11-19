# Dev Workspace

This folder contains experimental packages and development work.

## Structure

```
dev/
├── nt/                    # Neural Trader packages
│   └── lg/               # Logistics package (nt-logistics)
│       ├── src/          # Source code
│       ├── __test__/     # Tests
│       ├── examples/     # Usage examples
│       ├── docs/         # Documentation
│       ├── SPARC.md      # SPARC specification
│       └── package.json  # NPM config
└── README.md            # This file
```

## Neural Trader (nt)

### Logistics (lg) - `@ruv.io/nt-logistics`

A logistics and supply chain management package for Neural Trader.

**Status**: 🚧 In Development
**Dependencies**: None (standalone package)
**Type**: New package (not in original 110)

## Getting Started

```bash
# Navigate to package
cd dev/nt/lg

# Install dependencies (when ready)
pnpm install

# Build
pnpm build

# Test
pnpm test
```

## Development Workflow

1. **SPARC Specification** - Define the package requirements
2. **Scaffold** - Set up project structure
3. **Implement** - Write code
4. **Test** - Ensure quality
5. **Document** - Complete README and docs
6. **Build** - Create distributable package

---

**Created**: 2025-11-19
**Last Updated**: 2025-11-19
