# DevOps Microservice

Microservicio REST con endpoint `/DevOps` desplegado en Azure AKS con pipeline CI/CD completo.

## Tabla de Contenidos

- [Requisitos](#requisitos)
- [Instalación Local](#instalación-local)
- [Uso del API](#uso-del-api)
- [Docker](#docker)
- [Kubernetes](#kubernetes)
- [Infraestructura (Terraform)](#infraestructura-terraform)
- [Pipeline CI/CD](#pipeline-cicd)
- [Configuración de Secretos](#configuración-de-secretos)

## Requisitos

- Node.js >= 18.0.0
- Docker y Docker Compose
- kubectl
- Terraform >= 1.0.0
- Azure CLI (para despliegue en Azure)

## Instalación Local

```bash
# Clonar repositorio
git clone https://github.com/tu-usuario/devops-microservice.git
cd devops-microservice

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Ejecutar tests
npm test

# Ejecutar linter
npm run lint
```

## Uso del API

### Endpoint: POST /DevOps

**Headers requeridos:**
- `X-Parse-REST-API-Key`: API Key de autenticación
- `X-JWT-KWY`: Token JWT único por transacción
- `Content-Type`: application/json

**Request:**
```json
{
  "message": "This is a test",
  "to": "Juan Perez",
  "from": "Rita Asturia",
  "timeToLifeSec": 45
}
```

**Response:**
```json
{
  "message": "Hello Juan Perez your message will be send"
}
```

### Ejemplo con curl

```bash
# Generar JWT token
node src/utils/generateJwt.js

# Llamar al endpoint
curl -X POST \
  -H "X-Parse-REST-API-Key: 2f5ae96c-b558-4c7b-a590-a501ae1c3f6c" \
  -H "X-JWT-KWY: ${JWT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"message":"This is a test","to":"Juan Perez","from":"Rita Asturia","timeToLifeSec":45}' \
  http://localhost:3000/DevOps
```

### Otros métodos HTTP

Cualquier método HTTP diferente a POST retorna `ERROR`:
- GET /DevOps → ERROR (405)
- PUT /DevOps → ERROR (405)
- DELETE /DevOps → ERROR (405)

## Docker

### Construir imagen

```bash
docker build -t devops-microservice .
```

### Ejecutar con Docker Compose (2 nodos + load balancer)

```bash
docker-compose up -d
```

Esto levanta:
- 2 instancias del microservicio
- 1 nginx como load balancer en puerto 80

### Verificar estado

```bash
curl http://localhost/health
```

## Kubernetes

### Despliegue local (Minikube/Kind)

```bash
# Crear namespace y recursos
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/configmap.yaml
kubectl apply -f kubernetes/secret.yaml
kubectl apply -f kubernetes/deployment.yaml
kubectl apply -f kubernetes/service.yaml
kubectl apply -f kubernetes/hpa.yaml
```

### Verificar despliegue

```bash
kubectl get pods -n devops-microservice
kubectl get services -n devops-microservice
kubectl get hpa -n devops-microservice
```

## Infraestructura (Terraform)

### Configurar Azure

```bash
# Login en Azure
az login

# Configurar variables
export ARM_SUBSCRIPTION_ID="your-subscription-id"
export ARM_TENANT_ID="your-tenant-id"
export ARM_CLIENT_ID="your-client-id"
export ARM_CLIENT_SECRET="your-client-secret"
```

### Desplegar infraestructura

```bash
cd terraform

# Inicializar
terraform init

# Planificar
terraform plan

# Aplicar
terraform apply
```

### Recursos creados

- Resource Group
- Azure Container Registry (ACR)
- Azure Kubernetes Service (AKS) con autoescalado

## Pipeline CI/CD

El pipeline de GitHub Actions incluye:

### Stages

1. **Lint**: Análisis estático con ESLint + npm audit
2. **Test**: Ejecución de tests con cobertura
3. **Build**: Construcción de imagen Docker
4. **Deploy**: Despliegue automático a AKS

### Características

- Ejecución automática en push a cualquier rama
- Deploy a producción solo en `main`/`master`
- Deploy on-demand de versiones específicas
- Gestión de dependencias con npm ci
- Caché de Docker layers

### Ejecución manual (on-demand)

Ir a Actions → CI/CD Pipeline → Run workflow → Especificar versión

## Configuración de Secretos

### GitHub Secrets requeridos

| Secret | Descripción |
|--------|-------------|
| `ACR_NAME` | Nombre del Azure Container Registry |
| `ACR_USERNAME` | Usuario admin del ACR |
| `ACR_PASSWORD` | Password del ACR |
| `AKS_CLUSTER_NAME` | Nombre del cluster AKS |
| `AKS_RESOURCE_GROUP` | Resource group del AKS |
| `AZURE_CREDENTIALS` | JSON con credenciales de Azure |
| `DOMAIN_NAME` | Dominio para el ingress |
| `ARM_CLIENT_ID` | Client ID para Terraform |
| `ARM_CLIENT_SECRET` | Client Secret para Terraform |
| `ARM_SUBSCRIPTION_ID` | Subscription ID de Azure |
| `ARM_TENANT_ID` | Tenant ID de Azure |

### Generar AZURE_CREDENTIALS

```bash
az ad sp create-for-rbac --name "github-actions" --role contributor \
  --scopes /subscriptions/{subscription-id} --sdk-auth
```

## Estructura del Proyecto

```
├── src/
│   ├── index.js              # Aplicación principal
│   ├── routes/
│   │   └── devops.js         # Rutas del endpoint
│   ├── middleware/
│   │   └── auth.js           # Middleware de autenticación
│   └── utils/
│       └── generateJwt.js    # Utilidad para generar JWT
├── tests/
│   ├── devops.test.js        # Tests del endpoint
│   └── auth.test.js          # Tests de autenticación
├── kubernetes/
│   ├── namespace.yaml
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── configmap.yaml
│   ├── secret.yaml
│   └── hpa.yaml
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
├── .github/workflows/
│   ├── ci-cd.yml             # Pipeline principal
│   └── terraform.yml         # Pipeline de infraestructura
├── nginx/
│   └── nginx.conf            # Configuración load balancer
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## Tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch
npm run test:watch

# Ver cobertura
open coverage/lcov-report/index.html
```

## Licencia

MIT
