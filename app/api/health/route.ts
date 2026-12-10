import packageJson from '@/package.json';

export async function GET() {
  return Response.json({
    status: 'ok',
    app: 'EstoqueAprov',
    version: packageJson.version,
  });
}
