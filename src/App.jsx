// import { Canvas, useFrame, useThree } from '@react-three/fiber'
// import { KeyboardControls, useKeyboardControls, Environment, OrbitControls } from '@react-three/drei'
// import { Physics, RigidBody, useRapier } from '@react-three/rapier'
// import { useRef, useMemo, useEffect } from 'react'
// import * as THREE from 'three'

// // 1. KEYBOARD MAPPING
// const keyboardMap = [
//   { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
//   { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
//   { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
//   { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
//   { name: 'jump', keys: ['Space'] },
//   { name: 'run', keys: ['Shift'] },
// ]

// // 2. THE PLAYER BALL
// function Player() {
//   const body = useRef()
//   const [subscribeKeys, getKeys] = useKeyboardControls() // Hook to get input
//   const { rapier, world } = useRapier() // Physics world
//   const { camera } = useThree()

//   // Settings
//   const SPEED = 5
//   const RUN_SPEED = 10
//   const JUMP_FORCE = 5

//   // Reusable vectors (Performance)
//   const direction = useMemo(() => new THREE.Vector3(), [])
//   const frontVector = useMemo(() => new THREE.Vector3(), [])
//   const sideVector = useMemo(() => new THREE.Vector3(), [])

//   useFrame((state, delta) => {
//     if (!body.current) return

//     // A. READ INPUTS
//     const { forward, backward, left, right, jump, run } = getKeys()

//     // Debugging: Uncomment if keys aren't working
//     // if (forward) console.log("Forward pressed")

//     // B. CALCULATE MOVEMENT
//     // 1. Raw Input Vector
//     frontVector.set(0, 0, Number(backward) - Number(forward))
//     sideVector.set(Number(left) - Number(right), 0, 0)
//     direction.subVectors(frontVector, sideVector).normalize()

//     // 2. Adjust for Camera Angle (The "Third Person" Math)
//     // We only want the Y rotation (Horizontal), not X (Up/Down)
//     const cameraEuler = new THREE.Euler(0, camera.rotation.y, 0)
//     direction.applyEuler(cameraEuler)

//     // 3. Apply Speed
//     const activeSpeed = run ? RUN_SPEED : SPEED
//     direction.multiplyScalar(activeSpeed)

//     // C. APPLY PHYSICS
//     // Get current velocity to preserve gravity (Y axis)
//     const currentVel = body.current.linvel()
    
//     // Set X and Z velocity (Move), Keep Y velocity (Fall)
//     body.current.setLinvel({ 
//         x: direction.x, 
//         y: currentVel.y, 
//         z: direction.z 
//     }, true) // 'true' wakes up the body if it fell asleep

//     // D. JUMPING
//     if (jump) {
//         // Raycast down to check if we are on the ground
//         const ray = new rapier.Ray(body.current.translation(), { x: 0, y: -1, z: 0 })
//         const hit = world.castRay(ray, 10, true)
        
//         // If close to ground (< 0.6 distance), allow jump
//         if (hit && hit.toi < 0.6) {
//             body.current.setLinvel({ x: currentVel.x, y: JUMP_FORCE, z: currentVel.z }, true)
//         }
//     }

//     // E. CAMERA FOLLOW (Smoothly chase the ball)
//     const bodyPos = body.current.translation()
//     const cameraOffset = new THREE.Vector3(0, 4, 8) // Behind and up
//     cameraOffset.applyEuler(cameraEuler) // Rotate offset with camera
    
//     const targetCamPos = new THREE.Vector3(bodyPos.x, bodyPos.y, bodyPos.z).add(cameraOffset)
    
//     // Lerp camera position (Smooth follow)
//     state.camera.position.lerp(targetCamPos, 0.1)
//     state.camera.lookAt(bodyPos.x, bodyPos.y, bodyPos.z)
//   })

//   return (
//     <RigidBody 
//         ref={body} 
//         colliders="ball" 
//         position={[0, 5, 0]} 
//         friction={1} 
//         restitution={0.5}
//         enabledRotations={[true, true, true]}
//     >
//       <mesh castShadow>
//         <sphereGeometry args={[0.5, 32, 32]} />
//         <meshStandardMaterial color="hotpink" roughness={0.1} />
//       </mesh>
//     </RigidBody>
//   )
// }

// // 3. THE LEVEL
// function Level() {
//   return (
//     <group>
//         {/* Floor */}
//         <RigidBody type="fixed" friction={2}>
//             <mesh position={[0, -1, 0]} receiveShadow>
//                 <boxGeometry args={[50, 1, 50]} />
//                 <meshStandardMaterial color="#222" />
//             </mesh>
//         </RigidBody>
        
//         {/* Random Boxes to hit */}
//         <RigidBody type="dynamic" position={[0, 5, -5]} colliders="cuboid">
//             <mesh castShadow>
//                 <boxGeometry args={[1, 1, 1]} />
//                 <meshStandardMaterial color="orange" />
//             </mesh>
//         </RigidBody>
//     </group>
//   )
// }

// // 4. MAIN APP
// export default function App() {
//   return (
//     // tabIndex={0} makes this div focusable so it catches Keyboard events!
//     <div style={{ width: '100vw', height: '100vh', background: 'black' }}>
      
//       <KeyboardControls map={keyboardMap}>
//         <Canvas shadows camera={{ position: [0, 5, 10] }}>
          
//           <color attach="background" args={['#101010']} />
//           <ambientLight intensity={0.5} />
//           <directionalLight position={[10, 10, 5]} castShadow intensity={1} />
          
//           <Physics gravity={[0, -15, 0]}>
//             <Player />
//             <Level />
//           </Physics>

//           <Environment preset="city" />
//         </Canvas>
//       </KeyboardControls>

//       <div style={{ position: 'absolute', top: 20, left: 20, color: 'white' }}>
//         <h2>CLICK HERE TO START</h2>
//         <p>Use WASD to Move</p>
//       </div>
//     </div>
//   )
// }






import React, { useRef, useState, useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { KeyboardControls, useKeyboardControls, Environment, Text, Float } from '@react-three/drei'
import { Physics, RigidBody, CuboidCollider, useRapier } from '@react-three/rapier'
import { create } from 'zustand'

// --- 1. GAME STATE STORE ---
const useGameStore = create((set) => ({
  status: 'idle', // idle, playing, won, dead
  startGame: () => set({ status: 'playing' }),
  winGame: () => set({ status: 'won' }),
  die: () => set({ status: 'dead' }),
  reset: () => set({ status: 'playing' })
}))

// --- 2. INPUT MAPPING ---
const keyboardMap = [
  { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
  { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
  { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
  { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'run', keys: ['Shift'] },
]

// --- 3. THE PLAYER CONTROLLER ---
function Player() {
  const body = useRef()
  const [, getKeys] = useKeyboardControls()
  
  // FIX: Destructure 'rapier' and 'world' here so we can use them later
  const { rapier, world } = useRapier() 
  const { camera } = useThree()
  
  const status = useGameStore(state => state.status)
  const die = useGameStore(state => state.die)

  // TUNING
  const SPEED = 8
  const JUMP_FORCE = 12
  
  const direction = useMemo(() => new THREE.Vector3(), [])
  const frontVector = useMemo(() => new THREE.Vector3(), [])
  const sideVector = useMemo(() => new THREE.Vector3(), [])

  // Respawn Logic
  useEffect(() => {
    if (status === 'dead' || status === 'playing') {
        if(body.current) {
            body.current.setTranslation({ x: 0, y: 3, z: 0 })
            body.current.setLinvel({ x: 0, y: 0, z: 0 })
            body.current.setAngvel({ x: 0, y: 0, z: 0 })
        }
    }
  }, [status])

  useFrame((state, delta) => {
    if (!body.current || status === 'won') return

    // A. Death Check
    const pos = body.current.translation()
    if (pos.y < -5 && status !== 'dead') die()
    if (status === 'dead') return;

    // B. Controls
    const { forward, backward, left, right, jump } = getKeys()

    frontVector.set(0, 0, Number(backward) - Number(forward))
    sideVector.set(Number(left) - Number(right), 0, 0)
    direction.subVectors(frontVector, sideVector).normalize()
    
    const cameraEuler = new THREE.Euler(0, camera.rotation.y, 0)
    direction.applyEuler(cameraEuler)
    direction.multiplyScalar(SPEED)

    const vel = body.current.linvel()
    
    // Apply movement
    body.current.setLinvel({ 
        x: direction.x, 
        y: vel.y, 
        z: direction.z 
    }, true)

    // C. JUMP LOGIC (Fixed)
    if (jump) {
        // 1. Start ray slightly below center (to avoid hitting self)
        const rayOrigin = { x: pos.x, y: pos.y - 0.6, z: pos.z }
        const rayDir = { x: 0, y: -1, z: 0 }
        
        // 2. Use the 'rapier' object we got from the hook
        const ray = new rapier.Ray(rayOrigin, rayDir)
        
        // 3. Cast (Distance 0.5 is enough since we started low)
        const hit = world.castRay(ray, 0.5, true) 
        
        if (hit) {
            body.current.setLinvel({ x: vel.x, y: JUMP_FORCE, z: vel.z }, true)
        }
    }

    // D. Camera Follow
    const targetCamPos = new THREE.Vector3(pos.x, pos.y + 6, pos.z + 12)
    state.camera.position.lerp(targetCamPos, 0.1)
    state.camera.lookAt(pos.x, pos.y, pos.z)
  })

  return (
    <RigidBody 
        ref={body} 
        colliders="ball" 
        position={[0, 5, 0]} 
        friction={2} 
        restitution={0.2}
        linearDamping={0.5} 
        angularDamping={0.5} 
    >
      <mesh castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color={status === 'dead' ? 'black' : "#00ff88"} roughness={0.4} />
      </mesh>
    </RigidBody>
  )
}

// --- 4. OBSTACLES ---

function Sweeper({ position }) {
    const ref = useRef()
    useFrame((state) => {
        const t = state.clock.getElapsedTime()
        const rotation = new THREE.Quaternion()
        rotation.setFromEuler(new THREE.Euler(0, t * 2, 0)) 
        ref.current.setNextKinematicRotation(rotation)
    })
    return (
        <RigidBody ref={ref} type="kinematicPosition" position={position}>
            <mesh castShadow position={[0, 0.5, 0]}>
                <boxGeometry args={[8, 0.4, 0.4]} /> 
                <meshStandardMaterial color="#ff4444" />
            </mesh>
        </RigidBody>
    )
}

function MovingPlatform({ position, offset = 0 }) {
    const ref = useRef()
    useFrame((state) => {
        const t = state.clock.getElapsedTime()
        const x = Math.sin(t * 1.5 + offset) * 3 
        ref.current.setNextKinematicTranslation({ x: position[0] + x, y: position[1], z: position[2] })
    })
    return (
        <RigidBody ref={ref} type="kinematicPosition" position={position} friction={2}>
            <mesh receiveShadow>
                <boxGeometry args={[5, 0.5, 5]} /> 
                <meshStandardMaterial color="orange" />
            </mesh>
        </RigidBody>
    )
}

// --- 5. LEVEL LAYOUT ---
function Level() {
    const winGame = useGameStore(state => state.winGame)

    return (
        <group>
            {/* Start */}
            <RigidBody type="fixed" friction={2}>
                <mesh position={[0, -1, 0]} receiveShadow>
                    <boxGeometry args={[10, 1, 10]} />
                    <meshStandardMaterial color="#333" />
                </mesh>
                <Text rotation={[-Math.PI/2,0,0]} position={[0, 0.51, 3]} fontSize={0.5} color="white">
                    WASD + SPACE
                </Text>
            </RigidBody>

            {/* Trap 1 */}
            <RigidBody type="fixed" position={[0, -1, -12]} friction={2}>
                <mesh receiveShadow>
                    <boxGeometry args={[4, 1, 8]} />
                    <meshStandardMaterial color="#444" />
                </mesh>
            </RigidBody>
            <Sweeper position={[0, -0.25, -12]} />

            {/* Trap 2: Moving Platforms */}
            <MovingPlatform position={[0, -1, -20]} offset={0} />
            <MovingPlatform position={[0, -1, -28]} offset={Math.PI} />

            {/* Goal */}
            <RigidBody type="fixed" position={[0, -1, -38]} friction={2}>
                <mesh receiveShadow>
                    <boxGeometry args={[10, 1, 10]} />
                    <meshStandardMaterial color="gold" />
                </mesh>
                
                <CuboidCollider 
                    args={[3, 3, 3]} 
                    position={[0, 2, 0]} 
                    sensor 
                    onIntersectionEnter={() => winGame()}
                />
            </RigidBody>
            
            <Float speed={2} position={[0, 2, -38]}>
                <Text fontSize={1} color="black" outlineWidth={0.1} outlineColor="white">
                    VICTORY
                </Text>
            </Float>
        </group>
    )
}

// --- 6. UI OVERLAY ---
function UI() {
    const status = useGameStore(state => state.status)
    const reset = useGameStore(state => state.reset)

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            
            {status === 'dead' && (
                <div style={{ background: 'rgba(0,0,0,0.85)', padding: '40px', borderRadius: '20px', pointerEvents: 'auto', textAlign: 'center', border: '2px solid #ff4444' }}>
                    <h1 style={{ color: '#ff4444', margin: 0, fontSize: '4rem', fontFamily: 'fantasy' }}>WASTED</h1>
                    <button onClick={reset} style={{ marginTop: 20, padding: '15px 40px', fontSize: '1.5rem', cursor: 'pointer', background: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>TRY AGAIN</button>
                </div>
            )}

            {status === 'won' && (
                <div style={{ background: 'rgba(0,0,0,0.85)', padding: '40px', borderRadius: '20px', pointerEvents: 'auto', textAlign: 'center', border: '2px solid gold' }}>
                    <h1 style={{ color: 'gold', margin: 0, fontSize: '4rem', fontFamily: 'fantasy' }}>VICTORY!</h1>
                    <button onClick={reset} style={{ marginTop: 20, padding: '15px 40px', fontSize: '1.5rem', cursor: 'pointer', background: 'gold', border: 'none', borderRadius: '10px', fontWeight: 'bold', color: 'black' }}>REPLAY</button>
                </div>
            )}
        </div>
    )
}

// --- 7. MAIN APP ---
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black' }}>
      <KeyboardControls map={keyboardMap}>
        <Canvas shadows camera={{ position: [0, 10, 10] }}>
          <color attach="background" args={['#101010']} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 20, 10]} castShadow intensity={1.5} />
          
          <Physics gravity={[0, -30, 0]}>
            <Player />
            <Level />
          </Physics>

          <Environment preset="city" />
        </Canvas>
        <UI />
      </KeyboardControls>
    </div>
  )
}