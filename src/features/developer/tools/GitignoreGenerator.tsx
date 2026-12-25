import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'
import { Download } from 'lucide-react'

const STACKS: Record<string, { label: string; icon: string; rules: string[] }> = {
  node: {
    label: 'Node.js',
    icon: '🟢',
    rules: [
      'node_modules/',
      'npm-debug.log*',
      'yarn-debug.log*',
      'yarn-error.log*',
      '.pnpm-debug.log*',
      '.npm',
      '.yarn/cache',
      '.yarn/unplugged',
      '.yarn/build-state.yml',
      '.yarn/install-state.gz',
      '.pnp.*',
    ],
  },
  python: {
    label: 'Python',
    icon: '🐍',
    rules: [
      '__pycache__/',
      '*.py[cod]',
      '*$py.class',
      '*.so',
      '.Python',
      'build/',
      'develop-eggs/',
      'dist/',
      'downloads/',
      'eggs/',
      '.eggs/',
      'lib/',
      'lib64/',
      'parts/',
      'sdist/',
      'var/',
      'wheels/',
      '*.egg-info/',
      '.installed.cfg',
      '*.egg',
      '.venv',
      'venv/',
      'ENV/',
      '.env',
      'pip-log.txt',
      'pip-delete-this-directory.txt',
      '.pytest_cache/',
      '.mypy_cache/',
      '.ruff_cache/',
    ],
  },
  react: {
    label: 'React / Vite',
    icon: '⚛️',
    rules: [
      'dist/',
      'dist-ssr/',
      '*.local',
      '.vite/',
    ],
  },
  nextjs: {
    label: 'Next.js',
    icon: '▲',
    rules: [
      '.next/',
      'out/',
      'build/',
      '.vercel',
    ],
  },
  java: {
    label: 'Java / Maven',
    icon: '☕',
    rules: [
      '*.class',
      '*.log',
      '*.ctxt',
      '.mtj.tmp/',
      '*.jar',
      '*.war',
      '*.nar',
      '*.ear',
      '*.zip',
      '*.tar.gz',
      '*.rar',
      'hs_err_pid*',
      'replay_pid*',
      'target/',
      'pom.xml.tag',
      'pom.xml.releaseBackup',
      'pom.xml.versionsBackup',
      'pom.xml.next',
      'release.properties',
    ],
  },
  dotnet: {
    label: '.NET / C#',
    icon: '🔷',
    rules: [
      'bin/',
      'obj/',
      '*.user',
      '*.suo',
      '.vs/',
      '*.userprefs',
      'packages/',
      '*.nupkg',
      '*.snupkg',
      'project.lock.json',
      'project.fragment.lock.json',
      'artifacts/',
    ],
  },
  go: {
    label: 'Go',
    icon: '🐹',
    rules: [
      '*.exe',
      '*.exe~',
      '*.dll',
      '*.so',
      '*.dylib',
      '*.test',
      '*.out',
      'go.work',
      'vendor/',
    ],
  },
  rust: {
    label: 'Rust',
    icon: '🦀',
    rules: [
      'debug/',
      'target/',
      'Cargo.lock',
      '**/*.rs.bk',
      '*.pdb',
    ],
  },
  docker: {
    label: 'Docker',
    icon: '🐳',
    rules: [
      '.dockerignore',
      'docker-compose.override.yml',
    ],
  },
  terraform: {
    label: 'Terraform',
    icon: '🏗️',
    rules: [
      '.terraform/',
      '*.tfstate',
      '*.tfstate.*',
      'crash.log',
      'crash.*.log',
      '*.tfvars',
      '*.tfvars.json',
      'override.tf',
      'override.tf.json',
      '*_override.tf',
      '*_override.tf.json',
      '.terraformrc',
      'terraform.rc',
    ],
  },
  macos: {
    label: 'macOS',
    icon: '🍎',
    rules: [
      '.DS_Store',
      '.AppleDouble',
      '.LSOverride',
      'Icon\r',
      '._*',
      '.DocumentRevisions-V100',
      '.fseventsd',
      '.Spotlight-V100',
      '.TemporaryItems',
      '.Trashes',
      '.VolumeIcon.icns',
      '.com.apple.timemachine.donotpresent',
    ],
  },
  windows: {
    label: 'Windows',
    icon: '🪟',
    rules: [
      'Thumbs.db',
      'Thumbs.db:encryptable',
      'ehthumbs.db',
      'ehthumbs_vista.db',
      '*.stackdump',
      '[Dd]esktop.ini',
      '$RECYCLE.BIN/',
      '*.cab',
      '*.msi',
      '*.msix',
      '*.msm',
      '*.msp',
      '*.lnk',
    ],
  },
  linux: {
    label: 'Linux',
    icon: '🐧',
    rules: [
      '*~',
      '.fuse_hidden*',
      '.directory',
      '.Trash-*',
      '.nfs*',
    ],
  },
  vscode: {
    label: 'VS Code',
    icon: '💙',
    rules: [
      '.vscode/*',
      '!.vscode/settings.json',
      '!.vscode/tasks.json',
      '!.vscode/launch.json',
      '!.vscode/extensions.json',
      '!.vscode/*.code-snippets',
      '.history/',
      '*.vsix',
    ],
  },
  jetbrains: {
    label: 'JetBrains',
    icon: '🧠',
    rules: [
      '.idea/',
      '*.iws',
      '*.iml',
      '*.ipr',
      'out/',
      '!**/src/main/**/out/',
      '!**/src/test/**/out/',
    ],
  },
  env: {
    label: 'Env / Secrets',
    icon: '🔐',
    rules: [
      '.env',
      '.env.local',
      '.env.*.local',
      '.env.development',
      '.env.test',
      '.env.production',
      '*.pem',
      '*.key',
      '*.p12',
      '*.pfx',
      'secrets.json',
      'credentials.json',
    ],
  },
  logs: {
    label: 'Logs & Temp',
    icon: '📋',
    rules: [
      '*.log',
      'logs/',
      '*.tmp',
      '*.temp',
      'tmp/',
      'temp/',
      '.cache/',
      'coverage/',
      '.nyc_output/',
    ],
  },
}

function buildGitignore(selected: string[]): string {
  if (selected.length === 0) return ''
  const sections = selected.map(key => {
    const s = STACKS[key]
    return `# ${s.label}\n${s.rules.join('\n')}`
  })
  return `# Generated by OneGo .gitignore Generator\n# https://onego.app\n\n${sections.join('\n\n')}\n`
}

export default function GitignoreGenerator() {
  const [selected, setSelected] = useState<string[]>(['node', 'macos', 'env'])

  function toggle(key: string) {
    setSelected(s => s.includes(key) ? s.filter(x => x !== key) : [...s, key])
  }

  const output = buildGitignore(selected)

  function download() {
    const blob = new Blob([output], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = '.gitignore'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <ToolLayout
      toolId="gitignore-generator"
      name=".gitignore Generator"
      description="Select your tech stack and get a complete .gitignore file instantly."
      category="developer"
    >
      <div className="space-y-5">
        {/* Stack selector */}
        <div className="rounded-xl border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Select your stack</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(STACKS).map(([key, s]) => (
              <button
                key={key}
                onClick={() => toggle(key)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-all active:scale-[0.97] ${
                  selected.includes(key)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-accent border-border'
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Output */}
        {output ? (
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b bg-muted/30">
              <span className="text-[12px] font-mono text-muted-foreground">.gitignore — {selected.length} stack{selected.length !== 1 ? 's' : ''}</span>
              <div className="flex items-center gap-2">
                <CopyButton text={output} />
                <button
                  onClick={download}
                  className="flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-[12px] font-medium hover:bg-accent transition-colors"
                >
                  <Download className="h-3 w-3" />
                  Download
                </button>
              </div>
            </div>
            <pre className="p-4 text-[12px] font-mono leading-relaxed overflow-x-auto max-h-[480px] overflow-y-auto scrollbar-thin text-muted-foreground whitespace-pre-wrap">
              {output}
            </pre>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed bg-muted/20 p-8 text-center text-sm text-muted-foreground">
            Select at least one stack above to generate your .gitignore
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
