# Create Protected Branch Action

Una GitHub Action profesional y completa para crear y proteger ramas automáticamente con múltiples opciones de configuración.

## ✨ Características

✅ **Crear ramas** en cualquier repositorio desde cualquier rama base  
✅ **3 niveles de protección**: básico, estricto, desarrollo  
✅ **Validación de convención**: enforce naming patterns (feature/, bugfix/, etc.)  
✅ **Crear PR inicial**: generar pull request automático  
✅ **Asignar labels**: categorizar la rama/PR  
✅ **Notificar usuarios**: mencionar responsables  
✅ **Manejo robusto de errores**: validaciones completas  

## 🚀 Uso Básico

### Opción 1: Workflow Dispatch (Manual)

```yaml
name: Create Branch
on:
  workflow_dispatch:
    inputs:
      branch_name:
        description: 'Branch name'
        required: true
      base_branch:
        description: 'Base branch'
        required: false
        default: 'main'
      protection_level:
        description: 'Protection level (basic/strict/development)'
        required: false
        default: 'basic'

jobs:
  create:
    runs-on: ubuntu-latest
    steps:
      - uses: WalkerBel92/action-create-protected-branch@v1
        with:
          repository: ${{ github.repository }}
          branch_name: ${{ github.event.inputs.branch_name }}
          base_branch: ${{ github.event.inputs.base_branch }}
          protection_level: ${{ github.event.inputs.protection_level }}
```

### Opción 2: Workflow Trigger

```yaml
name: Create Feature Branch
on:
  issues:
    types: [opened, labeled]

jobs:
  create:
    if: contains(github.event.issue.labels.*.name, 'create-branch')
    runs-on: ubuntu-latest
    steps:
      - uses: WalkerBel92/action-create-protected-branch@v1
        with:
          repository: ${{ github.repository }}
          branch_name: feature/${{ github.event.issue.number }}-${{ github.event.issue.title }}
          base_branch: develop
          protection_level: basic
          create_pr: true
          description: "Resolves #${{ github.event.issue.number }}"
```

## 📋 Inputs

| Input | Requerido | Tipo | Defecto | Descripción |
|-------|-----------|------|---------|-------------|
| `repository` | ✅ | string | - | Repositorio destino (owner/repo) |
| `branch_name` | ✅ | string | - | Nombre de la rama a crear |
| `base_branch` | ❌ | string | `main` | Rama base desde la que crear |
| `protection_level` | ❌ | string | `basic` | Nivel de protección: basic, strict, development, none |
| `validate_convention` | ❌ | boolean | `true` | Validar convención de nombres |
| `create_pr` | ❌ | boolean | `false` | Crear PR inicial automático |
| `description` | ❌ | string | - | Descripción de la rama/PR |
| `labels` | ❌ | string | - | Labels (separados por coma) |
| `notify_user` | ❌ | string | - | Usuario a mencionar en el PR |
| `auto_unprotect_days` | ❌ | number | `0` | Días para auto-desproteger (0 = nunca) |

## 📤 Outputs

| Output | Descripción |
|--------|-------------|
| `branch_url` | URL de la rama creada |
| `pr_url` | URL del PR creado (si aplica) |
| `protection_status` | Estado de la protección: applied, failed, not_applied |
| `message` | Mensaje de resultado |

## 🛡️ Niveles de Protección

### 🟢 Basic (Recomendado para ramas normales)
- ❌ Sin force push
- ❌ Sin deletions
- ⚠️ Admins pueden bypass
- ❌ Sin PR requerido

```yaml
protection_level: basic
```

### 🔴 Strict (Recomendado para main/production)
- ❌ Sin force push
- ❌ Sin deletions
- ✅ Admins NO pueden bypass
- ✅ PR requerido (1 review)
- ✅ Status checks requeridos
- ✅ Dismiss stale reviews

```yaml
protection_level: strict
```

### 🟡 Development (Para ramas de desarrollo)
- ✅ Force push permitido
- ✅ Deletions permitidas
- ❌ Sin protección adicional

```yaml
protection_level: development
```

## ✔️ Convenciones de Nombres Validadas

Prefijos válidos:
- `feature/` - nuevas características
- `bugfix/` - corrección de bugs
- `hotfix/` - correcciones urgentes en producción
- `release/` - preparación de releases
- `docs/` - documentación
- `refactor/` - refactoring de código
- `test/` - tests y QA
- `chore/` - tareas de mantenimiento

Ejemplos válidos:
```
✅ feature/user-authentication
✅ bugfix/header-layout-issue
✅ hotfix/critical-security-patch
✅ release/v2.0.0
✅ docs/api-documentation
```

Ejemplos inválidos:
```
❌ NewFeature (sin prefijo)
❌ feature_login (guion bajo en lugar de guion)
❌ FEATURE/uppercase (mayúsculas)
❌ feature/ (sin nombre)
```

## 📝 Ejemplos de Uso

### Crear rama simple con protección básica

```yaml
- uses: WalkerBel92/action-create-protected-branch@v1
  with:
    repository: myorg/myrepo
    branch_name: feature/new-dashboard
    base_branch: main
    protection_level: basic
```

### Crear rama desde develop con PR automático

```yaml
- uses: WalkerBel92/action-create-protected-branch@v1
  with:
    repository: myorg/myrepo
    branch_name: feature/user-login
    base_branch: develop
    protection_level: basic
    create_pr: true
    description: "Implement user authentication flow"
    labels: "enhancement,feature"
```

### Crear rama de hotfix protegida y notificar al team lead

```yaml
- uses: WalkerBel92/action-create-protected-branch@v1
  with:
    repository: myorg/myrepo
    branch_name: hotfix/critical-bug-fix
    base_branch: main
    protection_level: strict
    create_pr: true
    notify_user: team-lead
    labels: "hotfix,urgent"
```

### Crear rama de release con máxima protección

```yaml
- uses: WalkerBel92/action-create-protected-branch@v1
  with:
    repository: myorg/myrepo
    branch_name: release/v2.0.0
    base_branch: main
    protection_level: strict
    create_pr: true
    description: "Release version 2.0.0"
    labels: "release"
```

## 🔐 Permisos Requeridos

Tu token de GitHub debe tener estos permisos:

```yaml
permissions:
  contents: write              # Crear/modificar ramas
  pull-requests: write         # Crear PRs
  issues: read                # Leer issues (opcional)
```

Si usas un PAT personalizado, asegúrate de que tenga estos scopes:
- `repo` - Full control of private repositories
- `admin:repo_hook` - Full control of repository hooks

## ⚠️ Limitaciones Conocidas

- La rama base debe existir
- No pueden existir ramas con el mismo nombre
- Requiere permisos de push en el repositorio
- La protección de rama requiere permisos de admin en el repo

## 🐛 Troubleshooting

### Error: "Base branch not found"
- Verifica que la rama base existe
- Usa `git branch -r` para listar ramas remotas

### Error: "Branch already exists"
- La rama ya está creada
- Elimínala o usa otro nombre

### Error: "Authentication failed"
- Verifica que el token tiene los permisos correctos
- Revisa que el repositorio es accesible

### Error: "Cannot apply protection"
- Puede ser un problema de permisos en el repo
- Asegúrate de que tienes permisos de admin

## 📄 Licencia

MIT License - Ver LICENSE file

## 👤 Autor

**WalkerBel92** - [GitHub](https://github.com/WalkerBel92)

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Por favor:

1. Fork el repositorio
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

¿Preguntas o problemas? Abre un issue en el repositorio.