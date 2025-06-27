# n8n-nodes-hotmart

This is the n8n community node for Hotmart API integration.

## 📦 Installation

```bash
npm install n8n-nodes-hotmart
```

## 🔧 Development

```bash
# Install dependencies
pnpm install

# Build the node
pnpm build

# Run tests
pnpm test

# Run in development mode
pnpm dev
```

## 📁 Structure

```
n8n-hotmart/
├── nodes/              # Node implementation
├── credentials/        # OAuth2 credentials
├── __tests__/         # Test suite
├── docs/              # Documentation
└── dist/              # Compiled output
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run with coverage
pnpm test:coverage

# Run specific test
pnpm test -- --testNamePattern="webhook"
```

## 📚 Documentation

See the [main project documentation](../docs/) for detailed guides and examples.

## 📄 License

MIT