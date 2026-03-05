import './style.css'
import { Forma } from 'forma-embedded-view-sdk/auto'

interface ApiTest {
  name: string
  description: string
  action: () => Promise<unknown>
  setter?: (value: unknown) => Promise<void>
  getCurrentValue?: () => Promise<unknown>
}

const apiTests: ApiTest[] = [
  // Project Context APIs
  {
    name: 'project.get',
    description: 'Fetch all project metadata',
    action: async () => await Forma.project.get()
  },
  {
    name: 'project.getGeoLocation',
    description: 'Fetch project location (latitude and longitude)',
    action: async () => await Forma.project.getGeoLocation()
  },
  {
    name: 'getProjectId',
    description: 'Get the current project ID',
    action: async () => Forma.getProjectId()
  },
  {
    name: 'getRegion',
    description: 'Get the x-ads-region header value',
    action: async () => Forma.getRegion()
  },
  
  // Proposal API
  {
    name: 'proposal.getId',
    description: 'Get the current proposal ID',
    action: async () => await Forma.proposal.getId()
  },
  {
    name: 'proposal.getRootUrn',
    description: 'Get the proposal root URN',
    action: async () => await Forma.proposal.getRootUrn()
  },
  {
    name: 'proposal.getAll',
    description: 'Get all proposals in the project',
    action: async () => await Forma.proposal.getAll()
  },
  
  // Geometry API
  {
    name: 'geometry.getPathsByCategory (building)',
    description: 'Get all building paths',
    action: async () => await Forma.geometry.getPathsByCategory({ category: 'building' })
  },
  {
    name: 'geometry.getPathsByCategory (terrain)',
    description: 'Get all terrain paths',
    action: async () => await Forma.geometry.getPathsByCategory({ category: 'terrain' })
  },
  {
    name: 'geometry.getPathsByCategory (road)',
    description: 'Get all road paths',
    action: async () => await Forma.geometry.getPathsByCategory({ category: 'road' })
  },
  {
    name: 'geometry.getPathsByCategory (vegetation)',
    description: 'Get all vegetation paths',
    action: async () => await Forma.geometry.getPathsByCategory({ category: 'vegetation' })
  },
  {
    name: 'geometry.getTriangles (selected)',
    description: 'Get triangulated geometry for selected element',
    action: async () => {
      const selected = await Forma.selection.getSelection()
      if (selected.length === 0) return 'No element selected'
      const triangles = await Forma.geometry.getTriangles({ path: selected[0] })
      return { path: selected[0], vertexCount: triangles.length / 3, triangleCount: triangles.length / 9 }
    }
  },
  
  // Selection API
  {
    name: 'selection.getSelection',
    description: 'Get currently selected elements',
    action: async () => await Forma.selection.getSelection()
  },
  
  // Camera API
  {
    name: 'camera.getCurrent',
    description: 'Get current camera state',
    action: async () => await Forma.camera.getCurrent()
  },
  {
    name: 'camera.move',
    description: 'Move camera position and target',
    action: async () => await Forma.camera.getCurrent(),
    getCurrentValue: async () => await Forma.camera.getCurrent(),
    setter: async (value) => {
      const state = typeof value === 'string' ? JSON.parse(value) : value
      await Forma.camera.move({ position: state.position, target: state.target })
    }
  },
  {
    name: 'camera.switchPerspective',
    description: 'Toggle between perspective and orthographic camera',
    action: async () => {
      await Forma.camera.switchPerspective()
      return 'Camera perspective switched'
    }
  },
  
  // Analysis API
  {
    name: 'analysis.list',
    description: 'List all available analyses',
    action: async () => {
      const projectId = Forma.getProjectId()
      return await Forma.analysis.list({ authcontext: projectId })
    }
  },
  
  // Area Metrics API
  {
    name: 'areaMetrics.calculate (selected)',
    description: 'Calculate area metrics for selected elements',
    action: async () => {
      const selected = await Forma.selection.getSelection()
      if (selected.length === 0) return 'No element selected'
      return await Forma.areaMetrics.calculate({ paths: selected })
    }
  },
  
  // Render API - Visibility
  {
    name: 'render.hideElement (selected)',
    description: 'Hide selected element',
    action: async () => {
      const selected = await Forma.selection.getSelection()
      if (selected.length === 0) return 'No element selected'
      await Forma.render.hideElement({ path: selected[0] })
      return `Hidden: ${selected[0]}`
    }
  },
  {
    name: 'render.unhideAllElements',
    description: 'Show all hidden elements',
    action: async () => {
      await Forma.render.unhideAllElements()
      return 'All elements unhidden'
    }
  },
  {
    name: 'render.cleanup',
    description: 'Clean up all render changes',
    action: async () => {
      await Forma.render.cleanup()
      return 'Render cleanup complete'
    }
  },
  
  // Render API - Colors
  {
    name: 'render.elementColors.set (selected)',
    description: 'Set color for selected elements (hex)',
    action: async () => {
      const selected = await Forma.selection.getSelection()
      if (selected.length === 0) return 'No element selected'
      return { paths: selected, color: '#ff0000' }
    },
    getCurrentValue: async () => {
      const selected = await Forma.selection.getSelection()
      return { paths: selected, color: '#ff0000' }
    },
    setter: async (value) => {
      const config = typeof value === 'string' ? JSON.parse(value) : value
      const pathsToColor = new Map<string, string>()
      for (const path of config.paths) {
        pathsToColor.set(path, config.color)
      }
      await Forma.render.elementColors.set({ pathsToColor })
    }
  },
  {
    name: 'render.elementColors.clear (selected)',
    description: 'Clear colors for selected elements',
    action: async () => {
      const selected = await Forma.selection.getSelection()
      if (selected.length === 0) return 'No element selected'
      await Forma.render.elementColors.clear({ paths: selected })
      return `Colors cleared for ${selected.length} element(s)`
    }
  },
  {
    name: 'render.elementColors.clearAll',
    description: 'Clear all element color overrides',
    action: async () => {
      await Forma.render.elementColors.clearAll()
      return 'All element colors cleared'
    }
  },
  
  // Sun API
  {
    name: 'sun.getDate',
    description: 'Get current sun date/time',
    action: async () => await Forma.sun.getDate()
  },
  {
    name: 'sun.setDate',
    description: 'Set sun date/time',
    action: async () => {
      const date = await Forma.sun.getDate()
      return date.toISOString()
    },
    getCurrentValue: async () => {
      const date = await Forma.sun.getDate()
      return date.toISOString()
    },
    setter: async (value) => {
      const dateStr = typeof value === 'string' ? value : String(value)
      await Forma.sun.setDate({ date: new Date(dateStr) })
    }
  },
  
  // Terrain API
  {
    name: 'terrain.getBbox',
    description: 'Get terrain bounding box',
    action: async () => await Forma.terrain.getBbox()
  },
  {
    name: 'terrain.getElevationAt',
    description: 'Get terrain elevation at (0,0)',
    action: async () => {
      return { x: 0, y: 0 }
    },
    getCurrentValue: async () => ({ x: 0, y: 0 }),
    setter: async (value) => {
      const coords = typeof value === 'string' ? JSON.parse(value) : value
      const elevation = await Forma.terrain.getElevationAt({ x: coords.x, y: coords.y })
      alert(`Elevation at (${coords.x}, ${coords.y}): ${elevation}m`)
    }
  },
  {
    name: 'terrain.getPads',
    description: 'Get all terrain pads',
    action: async () => await Forma.terrain.getPads()
  }
]

function formatValue(value: unknown): string {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'
  if (typeof value === 'string') return value
  if (value instanceof Float32Array || value instanceof Uint8Array) {
    return `${value.constructor.name}(${value.length} elements)`
  }
  if (Array.isArray(value)) {
    if (value.length > 10) {
      return JSON.stringify(value.slice(0, 10), null, 2) + `\n... and ${value.length - 10} more items`
    }
    return JSON.stringify(value, null, 2)
  }
  return JSON.stringify(value, null, 2)
}

function createApiTestElement(test: ApiTest): HTMLElement {
  const container = document.createElement('div')
  container.className = 'api-test'
  
  const header = document.createElement('div')
  header.className = 'api-test-header'
  
  const title = document.createElement('h3')
  title.textContent = test.name
  
  const description = document.createElement('p')
  description.className = 'api-test-description'
  description.textContent = test.description
  
  header.appendChild(title)
  header.appendChild(description)
  
  const buttonContainer = document.createElement('div')
  buttonContainer.className = 'api-test-buttons'
  
  const runButton = document.createElement('button')
  runButton.textContent = test.setter ? 'Get Value' : 'Run'
  runButton.className = 'btn btn-primary'
  
  const resultArea = document.createElement('pre')
  resultArea.className = 'api-test-result'
  resultArea.textContent = 'Click to run...'
  
  runButton.addEventListener('click', async () => {
    resultArea.textContent = 'Loading...'
    resultArea.className = 'api-test-result loading'
    try {
      const result = await test.action()
      resultArea.textContent = formatValue(result)
      resultArea.className = 'api-test-result success'
    } catch (error) {
      resultArea.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`
      resultArea.className = 'api-test-result error'
    }
  })
  
  buttonContainer.appendChild(runButton)
  
  // Add setter button if available
  if (test.setter) {
    const setButton = document.createElement('button')
    setButton.textContent = 'Set Value'
    setButton.className = 'btn btn-secondary'
    
    setButton.addEventListener('click', async () => {
      try {
        // Get current value as default
        let currentValue: unknown = ''
        if (test.getCurrentValue) {
          currentValue = await test.getCurrentValue()
        }
        
        const defaultStr = typeof currentValue === 'string' 
          ? currentValue 
          : JSON.stringify(currentValue, null, 2)
        
        const newValue = prompt(`Enter new value for ${test.name}:`, defaultStr)
        
        if (newValue !== null) {
          resultArea.textContent = 'Setting value...'
          resultArea.className = 'api-test-result loading'
          
          await test.setter!(newValue)
          resultArea.textContent = `Value set successfully!\nNew value: ${newValue}`
          resultArea.className = 'api-test-result success'
        }
      } catch (error) {
        resultArea.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`
        resultArea.className = 'api-test-result error'
      }
    })
    
    buttonContainer.appendChild(setButton)
  }
  
  container.appendChild(header)
  container.appendChild(buttonContainer)
  container.appendChild(resultArea)
  
  return container
}

function init() {
  const app = document.querySelector<HTMLDivElement>('#app')!
  
  app.innerHTML = `
    <div class="extension-container">
      <h1>Project APIs Test</h1>
      <p class="subtitle">Test all Forma Site Design Project APIs</p>
      <div id="api-tests"></div>
    </div>
  `
  
  const testsContainer = document.querySelector<HTMLDivElement>('#api-tests')!
  
  // Group APIs by category
  const categories: { [key: string]: ApiTest[] } = {
    'Project Context': [],
    'Proposal': [],
    'Geometry': [],
    'Selection': [],
    'Camera': [],
    'Analysis': [],
    'Area Metrics': [],
    'Render': [],
    'Sun': [],
    'Terrain': []
  }
  
  for (const test of apiTests) {
    if (test.name.startsWith('project.') || test.name.startsWith('getProject') || test.name.startsWith('getRegion')) {
      categories['Project Context'].push(test)
    } else if (test.name.startsWith('proposal')) {
      categories['Proposal'].push(test)
    } else if (test.name.startsWith('geometry')) {
      categories['Geometry'].push(test)
    } else if (test.name.startsWith('selection')) {
      categories['Selection'].push(test)
    } else if (test.name.startsWith('camera')) {
      categories['Camera'].push(test)
    } else if (test.name.startsWith('analysis')) {
      categories['Analysis'].push(test)
    } else if (test.name.startsWith('areaMetrics')) {
      categories['Area Metrics'].push(test)
    } else if (test.name.startsWith('render')) {
      categories['Render'].push(test)
    } else if (test.name.startsWith('sun')) {
      categories['Sun'].push(test)
    } else if (test.name.startsWith('terrain')) {
      categories['Terrain'].push(test)
    }
  }
  
  for (const [category, tests] of Object.entries(categories)) {
    if (tests.length === 0) continue
    
    const section = document.createElement('section')
    section.className = 'api-category'
    
    const categoryTitle = document.createElement('h2')
    categoryTitle.textContent = category
    section.appendChild(categoryTitle)
    
    for (const test of tests) {
      section.appendChild(createApiTestElement(test))
    }
    
    testsContainer.appendChild(section)
  }
}

init()
