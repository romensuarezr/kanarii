import {
  initializeTestEnvironment,
  RulesTestEnvironment,
  assertSucceeds,
  assertFails
} from "@firebase/rules-unit-testing";
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import * as fs from "fs";

const PROJECT_ID = "kanarii-rules-testing";

async function runTests() {
  console.log("Inicializando entorno de pruebas para Firestore Rules...");
  
  const testEnv: RulesTestEnvironment = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });

  try {
    // 1. Limpiar base de datos al inicio
    await testEnv.clearFirestore();

    // ==========================================
    // SECCIÓN 1: REGLAS DE USUARIOS (/users/{uid})
    // ==========================================
    console.log("\n--- Probando reglas de /users/{uid} ---");
    
    // Alice intenta leer y escribir su propio perfil
    const aliceDb = testEnv.authenticatedContext("alice").firestore();
    const bobDb = testEnv.authenticatedContext("bob").firestore();
    const adminDb = testEnv.authenticatedContext("global-admin").firestore();
    const unauthDb = testEnv.unauthenticatedContext().firestore();

    // Alice crea su propio perfil sin rol admin (debe tener éxito)
    await assertSucceeds(
      setDoc(doc(aliceDb, "users", "alice"), {
        name: "Alice",
        role: "user"
      })
    );
    console.log("✓ Alice puede crear su propio perfil de usuario");

    // Alice intenta crear su perfil como admin global (debe fallar)
    await assertFails(
      setDoc(doc(aliceDb, "users", "alice-malicious"), {
        name: "Malicious Alice",
        role: "admin"
      })
    );
    console.log("✓ Alice no puede crearse a sí misma como admin global");

    // Bob intenta escribir en el perfil de Alice (debe fallar)
    await assertFails(
      setDoc(doc(bobDb, "users", "alice"), {
        name: "Bob pretending to be Alice"
      })
    );
    console.log("✓ Bob no puede escribir en el perfil de Alice");

    // Bob puede leer el perfil de Alice si está autenticado
    await assertSucceeds(
      getDoc(doc(bobDb, "users", "alice"))
    );
    console.log("✓ Bob (autenticado) puede leer el perfil de Alice");

    // Un usuario no autenticado no puede leer perfiles
    await assertFails(
      getDoc(doc(unauthDb, "users", "alice"))
    );
    console.log("✓ Usuario no autenticado no puede leer perfiles");


    // ==========================================
    // SECCIÓN 2: REGLAS DE COMUNIDADES Y MEMBRESÍAS
    // ==========================================
    console.log("\n--- Probando reglas de /comunidades y /community_members ---");

    // Creamos datos iniciales sin evaluar reglas de seguridad (bypass)
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      
      // Creamos comunidadA (privada / esPublica: false)
      await setDoc(doc(db, "comunidades", "comunidadA"), {
        nombre: "Comunidad A",
        createdBy: "alice",
        adminUids: ["alice", "elena"],
        requiereAprobacion: false,
        esPublica: false
      });

      // Creamos comunidadPublica (esPublica: true)
      await setDoc(doc(db, "comunidades", "comunidadPublica"), {
        nombre: "Comunidad Pública",
        createdBy: "alice",
        adminUids: ["alice"],
        requiereAprobacion: false,
        esPublica: true
      });

      // Alice es admin de comunidadA
      await setDoc(doc(db, "community_members", "comunidadA_alice"), {
        rol: "admin",
        userId: "alice",
        communityId: "comunidadA"
      });

      // Crear usuario global-admin en /users
      await setDoc(doc(db, "users", "global-admin"), {
        name: "Super Admin",
        role: "admin"
      });

      // Bob es miembro normal de comunidadA
      await setDoc(doc(db, "community_members", "comunidadA_bob"), {
        rol: "miembro",
        userId: "bob",
        communityId: "comunidadA"
      });

      // David es custodio en comunidadPublica
      await setDoc(doc(db, "community_members", "comunidadPublica_david"), {
        rol: "miembro",
        userId: "david",
        communityId: "comunidadPublica",
        membershipType: "custodian"
      });

      // Evento en comunidadA (privada)
      await setDoc(doc(db, "eventos", "eventoPrivado"), {
        titulo: "Taller interno",
        communityId: "comunidadA",
        createdBy: "alice"
      });

      // Evento en comunidadPublica (pública)
      await setDoc(doc(db, "eventos", "eventoPublico"), {
        titulo: "Asamblea abierta",
        communityId: "comunidadPublica",
        createdBy: "alice"
      });

      // Charlie no tiene ninguna relación con comunidadA ni con comunidadPublica
    });

    const charlieDb = testEnv.authenticatedContext("charlie").firestore();
    const elenaDb = testEnv.authenticatedContext("elena").firestore();

    // Test A: Admin (Alice) puede editar la comunidad
    await assertSucceeds(
      updateDoc(doc(aliceDb, "comunidades", "comunidadA"), {
        nombre: "Comunidad A - Editada"
      })
    );
    console.log("✓ Admin (Alice) puede editar la comunidad");

    // Test A.2 (T-178): Admin en adminUids (Elena) puede editar la comunidad
    await assertSucceeds(
      updateDoc(doc(elenaDb, "comunidades", "comunidadA"), {
        nombre: "Comunidad A - Editada por Elena"
      })
    );
    console.log("✓ Admin en adminUids (Elena) puede editar la comunidad");

    // Test B: Miembro (Bob) NO puede editar campos generales de la comunidad (solo leer o enabledModules)
    await assertFails(
      updateDoc(doc(bobDb, "comunidades", "comunidadA"), {
        nombre: "Intento de edición por Bob"
      })
    );
    console.log("✓ Miembro (Bob) no puede editar campos arbitrarios de la comunidad");

    // Test B.2 (T-178): Miembro (Bob) SÍ puede actualizar enabledModules y updatedAt
    await assertSucceeds(
      updateDoc(doc(bobDb, "comunidades", "comunidadA"), {
        enabledModules: ["proyectos", "recursos"],
        updatedAt: new Date().toISOString()
      })
    );
    console.log("✓ Miembro (Bob) puede actualizar enabledModules y updatedAt");

    // Test B.3 (T-178): Miembro (Bob) NO puede actualizar enabledModules junto con otros campos restringidos
    await assertFails(
      updateDoc(doc(bobDb, "comunidades", "comunidadA"), {
        enabledModules: ["proyectos"],
        nombre: "Hackeado por Bob"
      })
    );
    console.log("✓ Miembro (Bob) no puede actualizar enabledModules si incluye otros campos");

    // Test B.4 (T-178): Miembro (Bob) NO puede borrar la comunidad
    await assertFails(
      deleteDoc(doc(bobDb, "comunidades", "comunidadA"))
    );
    console.log("✓ Miembro (Bob) no puede borrar la comunidad");

    // Test C: Miembro (Bob) sí puede leer la comunidad
    await assertSucceeds(
      getDoc(doc(bobDb, "comunidades", "comunidadA"))
    );
    console.log("✓ Miembro (Bob) puede leer la comunidad");

    // Test D: Un no-miembro (Charlie) puede leer la comunidad (lectura autenticada pública por regla line 82)
    await assertSucceeds(
      getDoc(doc(charlieDb, "comunidades", "comunidadA"))
    );
    console.log("✓ No-miembro (Charlie) puede leer la comunidad");

    // Test E: Charlie no puede modificar la comunidad
    await assertFails(
      updateDoc(doc(charlieDb, "comunidades", "comunidadA"), {
        nombre: "Intento de edición por Charlie"
      })
    );
    console.log("✓ No-miembro (Charlie) no puede editar la comunidad");

    // Test ADR-027: Apertura pública de comunidades
    // F1: Usuario anónimo puede leer comunidad si esPublica == true
    await assertSucceeds(
      getDoc(doc(unauthDb, "comunidades", "comunidadPublica"))
    );
    console.log("✓ Usuario no autenticado puede leer comunidad pública (ADR-027)");

    // F2: Usuario anónimo NO puede leer comunidad si esPublica != true
    await assertFails(
      getDoc(doc(unauthDb, "comunidades", "comunidadA"))
    );
    console.log("✓ Usuario no autenticado NO puede leer comunidad privada (ADR-027)");

    // F3: Usuario anónimo no puede crear, editar o borrar comunidades
    await assertFails(
      setDoc(doc(unauthDb, "comunidades", "comunidadAnonima"), {
        nombre: "Anon",
        esPublica: true
      })
    );
    console.log("✓ Usuario no autenticado no puede crear comunidades");


    // ==========================================
    // SECCIÓN 3: REGLAS DE MEMBRESÍAS ESPECÍFICAS
    // ==========================================
    console.log("\n--- Probando reglas específicas de /community_members ---");

    // Alice (admin) puede actualizar la membresía de Bob
    await assertSucceeds(
      updateDoc(doc(aliceDb, "community_members", "comunidadA_bob"), {
        rol: "admin" // Alice promueve a Bob
      })
    );
    console.log("✓ Admin (Alice) puede editar membresías de otros en su comunidad");

    // Restauramos el rol de Bob a miembro para los siguientes tests
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "community_members", "comunidadA_bob"), {
        rol: "miembro",
        userId: "bob",
        communityId: "comunidadA"
      });
    });

    // Bob (miembro) no puede editar la membresía de Alice
    await assertFails(
      updateDoc(doc(bobDb, "community_members", "comunidadA_alice"), {
        rol: "visitante"
      })
    );
    console.log("✓ Miembro (Bob) no puede editar membresías de otros");

    // Lectura de membresías:
    // Charlie (autenticado, no miembro) NO puede leer la membresía de una comunidad privada
    await assertFails(
      getDoc(doc(charlieDb, "community_members", "comunidadA_bob"))
    );
    console.log("✓ Usuario autenticado NO miembro no puede leer membresías de comunidad privada");

    // Charlie (autenticado, no miembro) SÍ puede leer la membresía de una comunidad pública (ADR-027)
    await assertSucceeds(
      getDoc(doc(charlieDb, "community_members", "comunidadPublica_david"))
    );
    console.log("✓ Usuario autenticado puede leer membresías de una comunidad pública (ADR-027)");

    // Usuario anónimo NO puede leer membresías de ninguna comunidad (incluso si es pública)
    await assertFails(
      getDoc(doc(unauthDb, "community_members", "comunidadPublica_david"))
    );
    console.log("✓ Usuario anónimo NO puede leer membresías de comunidad pública");

    // Lectura de eventos:
    // Bob (miembro de comunidadA) sí puede leer evento de comunidadA (privada)
    await assertSucceeds(
      getDoc(doc(bobDb, "eventos", "eventoPrivado"))
    );
    console.log("✓ Miembro puede leer evento de comunidad privada");

    // Charlie (autenticado, no miembro) NO puede leer evento de comunidadA (privada)
    await assertFails(
      getDoc(doc(charlieDb, "eventos", "eventoPrivado"))
    );
    console.log("✓ No miembro NO puede leer evento de comunidad privada");

    // Charlie (autenticado, no miembro) SÍ puede leer evento de comunidadPublica (ADR-027)
    await assertSucceeds(
      getDoc(doc(charlieDb, "eventos", "eventoPublico"))
    );
    console.log("✓ Usuario autenticado puede leer eventos de comunidad pública (ADR-027)");

    // Usuario anónimo NO puede leer evento de comunidad pública (requiere autenticación)
    await assertFails(
      getDoc(doc(unauthDb, "eventos", "eventoPublico"))
    );
    console.log("✓ Usuario anónimo NO puede leer eventos de comunidad pública");

    // ==========================================
    // SECCIÓN 4: VALIDACIÓN DE membershipType Y headline (T-162)
    // ==========================================
    console.log("\n--- Probando validación de membershipType y headline (T-162) ---");

    // Admin (Alice) puede asignar membershipType válido y headline <= 45 chars
    await assertSucceeds(
      updateDoc(doc(aliceDb, "community_members", "comunidadA_bob"), {
        membershipType: "custodian",
        headline: "Bioconstrucción y riego"
      })
    );
    console.log("✓ Admin puede asignar membershipType válido ('custodian') y headline <= 45 chars");

    // Admin NO puede asignar membershipType inválido ('miembro' o 'propietario')
    await assertFails(
      updateDoc(doc(aliceDb, "community_members", "comunidadA_bob"), {
        membershipType: "miembro"
      })
    );
    await assertFails(
      updateDoc(doc(aliceDb, "community_members", "comunidadA_bob"), {
        membershipType: "propietario"
      })
    );
    console.log("✓ Se rechazan valores legacy/inválidos ('miembro', 'propietario') en membershipType");

    // Se rechaza headline > 45 chars en community_members y profiles
    const headlineLargo = "a".repeat(46);
    await assertFails(
      updateDoc(doc(aliceDb, "community_members", "comunidadA_bob"), {
        headline: headlineLargo
      })
    );
    await assertFails(
      setDoc(doc(aliceDb, "profiles", "alice"), {
        headline: headlineLargo
      })
    );
    await assertSucceeds(
      setDoc(doc(aliceDb, "profiles", "alice"), {
        headline: "Facilitación y huerta"
      })
    );
    console.log("✓ Validación de headline <= 45 chars en community_members y profiles");

    // ==========================================
    // SECCIÓN 7: ANUNCIOS GLOBALES, RESIDENCIAS Y CHAT 1-A-1
    // ==========================================
    console.log("\n--- Probando reglas de anuncios globales, residencias y chat 1-a-1 ---");

    // Un usuario normal no puede publicar un anuncio global
    await assertFails(
      setDoc(doc(aliceDb, "system_announcements", "anuncio1"), {
        title: "Actualización de prueba",
        body: "Hola a todos",
        createdAt: new Date().toISOString()
      })
    );
    console.log("✓ Usuario normal no puede crear system_announcements");

    // Admin global crea anuncio global
    await assertSucceeds(
      setDoc(doc(adminDb, "system_announcements", "anuncio1"), {
        title: "Actualización Kanarii v0.16.0",
        body: "Nuevas funcionalidades",
        createdAt: new Date().toISOString()
      })
    );
    // Usuarios autenticados pueden leerlo
    await assertSucceeds(
      getDoc(doc(bobDb, "system_announcements", "anuncio1"))
    );
    console.log("✓ Admin global crea anuncio y usuario autenticado puede leerlo");

    // Bob guarda su estado de lectura en /users/bob/announcement_states/anuncio1
    await assertSucceeds(
      setDoc(doc(bobDb, "users", "bob", "announcement_states", "anuncio1"), {
        isRead: true,
        readAt: new Date().toISOString()
      })
    );
    // Alice no puede escribir en el announcement_state de Bob
    await assertFails(
      setDoc(doc(aliceDb, "users", "bob", "announcement_states", "anuncio1"), {
        isRead: false
      })
    );
    console.log("✓ Usuario solo gestiona sus propios announcement_states");

    // Residencias: admin de comunidad puede crear; usuario no admin falla
    await assertSucceeds(
      setDoc(doc(aliceDb, "residencias", "residencia1"), {
        communityId: "comunidadA",
        titulo: "Cabaña Laurisilva",
        plazas: 2
      })
    );
    await assertFails(
      setDoc(doc(bobDb, "residencias", "residencia2"), {
        communityId: "comunidadA",
        titulo: "Habitación intento",
        plazas: 1
      })
    );
    console.log("✓ Solo admin de comunidad puede gestionar residencias");

    // Conversaciones 1-a-1: Alice y Bob
    const pairId = "alice_bob";
    await assertSucceeds(
      setDoc(doc(aliceDb, "conversations", pairId), {
        participants: ["alice", "bob"],
        lastMessage: "Hola Bob",
        updatedAt: new Date().toISOString()
      })
    );

    // Charlie no puede leer la conversación de Alice y Bob
    await assertFails(
      getDoc(doc(charlieDb, "conversations", pairId))
    );
    // Alice y Bob sí pueden leerla
    await assertSucceeds(
      getDoc(doc(bobDb, "conversations", pairId))
    );
    console.log("✓ Conversación 1-a-1 privada y restringida a sus participantes");

    // Enviar mensaje en la subcolección /messages
    await assertSucceeds(
      setDoc(doc(aliceDb, "conversations", pairId, "messages", "msg1"), {
        senderId: "alice",
        text: "Hola Bob!",
        createdAt: new Date().toISOString()
      })
    );
    // Charlie no puede escribir en la conversación de Alice y Bob
    await assertFails(
      setDoc(doc(charlieDb, "conversations", pairId, "messages", "msg_malicioso"), {
        senderId: "charlie",
        text: "Mensaje espía",
        createdAt: new Date().toISOString()
      })
    );
    console.log("✓ Mensajes 1-a-1 protegidos contra intrusos");

    // Notificaciones personales directas en /users/{uid}/notifications
    await assertSucceeds(
      setDoc(doc(aliceDb, "users", "bob", "notifications", "notif_de_alice"), {
        userId: "bob",
        senderId: "alice",
        type: "connection_request",
        leida: false,
        createdAt: new Date().toISOString()
      })
    );
    // Bob puede leerla y marcarla como leída
    await assertSucceeds(
      updateDoc(doc(bobDb, "users", "bob", "notifications", "notif_de_alice"), {
        leida: true
      })
    );
    // Charlie no puede leer las notificaciones de Bob
    await assertFails(
      getDoc(doc(charlieDb, "users", "bob", "notifications", "notif_de_alice"))
    );
    console.log("✓ Notificaciones directas entre usuarios y privadas para el receptor");

    console.log("\n==========================================");
    console.log("🎉 ¡TODAS LAS PRUEBAS PASARON EXITOSAMENTE! 🎉");
    console.log("==========================================\n");

  } catch (error) {
    console.error("❌ Error durante la ejecución de las pruebas:", error);
    throw error;
  } finally {
    // Liberar recursos
    await testEnv.cleanup();
  }
}

runTests().catch((err) => {
  process.exit(1);
});
