/**
 * Global configuration for CodePilot CLI
 *
 * Centralizes all configuration including environment variables and paths
 * Environment files should be loaded using Node's --env-file flag
 */

import { existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import packageJson from '../package.json'

class Configuration {
  public readonly serverUrl: string
  public readonly webappUrl: string
  public readonly isDaemonProcess: boolean

  // Directories and paths (from persistence)
  public readonly codepilotHomeDir: string
  public readonly logsDir: string
  public readonly settingsFile: string
  public readonly privateKeyFile: string
  public readonly daemonStateFile: string
  public readonly daemonLockFile: string
  public readonly currentCliVersion: string

  public readonly isExperimentalEnabled: boolean
  public readonly disableCaffeinate: boolean

  constructor() {
    // Server configuration - priority: parameter > environment > default
    // Support both CODEPILOT_ and legacy HAPPY_ prefixes for backwards compatibility
    this.serverUrl = process.env.CODEPILOT_SERVER_URL || process.env.HAPPY_SERVER_URL || 'https://api.cluster-fluster.com'
    this.webappUrl = process.env.CODEPILOT_WEBAPP_URL || process.env.HAPPY_WEBAPP_URL || 'https://app.codepilot.dev'

    // Check if we're running as daemon based on process args
    const args = process.argv.slice(2)
    this.isDaemonProcess = args.length >= 2 && args[0] === 'daemon' && (args[1] === 'start-sync')

    // Directory configuration - Priority: CODEPILOT_HOME_DIR env > HAPPY_HOME_DIR env > default home dir
    if (process.env.CODEPILOT_HOME_DIR) {
      const expandedPath = process.env.CODEPILOT_HOME_DIR.replace(/^~/, homedir())
      this.codepilotHomeDir = expandedPath
    } else if (process.env.HAPPY_HOME_DIR) {
      // Legacy support
      const expandedPath = process.env.HAPPY_HOME_DIR.replace(/^~/, homedir())
      this.codepilotHomeDir = expandedPath
    } else {
      this.codepilotHomeDir = join(homedir(), '.codepilot')
    }

    this.logsDir = join(this.codepilotHomeDir, 'logs')
    this.settingsFile = join(this.codepilotHomeDir, 'settings.json')
    this.privateKeyFile = join(this.codepilotHomeDir, 'access.key')
    this.daemonStateFile = join(this.codepilotHomeDir, 'daemon.state.json')
    this.daemonLockFile = join(this.codepilotHomeDir, 'daemon.state.json.lock')

    this.isExperimentalEnabled = ['true', '1', 'yes'].includes((process.env.CODEPILOT_EXPERIMENTAL || process.env.HAPPY_EXPERIMENTAL)?.toLowerCase() || '');
    this.disableCaffeinate = ['true', '1', 'yes'].includes((process.env.CODEPILOT_DISABLE_CAFFEINATE || process.env.HAPPY_DISABLE_CAFFEINATE)?.toLowerCase() || '');

    this.currentCliVersion = packageJson.version

    if (!existsSync(this.codepilotHomeDir)) {
      mkdirSync(this.codepilotHomeDir, { recursive: true })
    }
    // Ensure directories exist
    if (!existsSync(this.logsDir)) {
      mkdirSync(this.logsDir, { recursive: true })
    }
  }
}

export const configuration: Configuration = new Configuration()
