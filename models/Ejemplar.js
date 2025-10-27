const db = require('../config/db');

class Ejemplar {
  static async getAll() {
    const [rows] = await db.query(
      `SELECT e.*, l.titulo, l.autor, l.isbn 
       FROM ejemplar e
       LEFT JOIN libro l ON e.id_libro = l.id
       ORDER BY e.id`
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query(
      `SELECT e.*, l.titulo, l.autor, l.isbn 
       FROM ejemplar e
       LEFT JOIN libro l ON e.id_libro = l.id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0];
  }

  static async getByLibro(idLibro) {
    const [rows] = await db.query('SELECT * FROM ejemplar WHERE id_libro = ?', [idLibro]);
    return rows;
  }

  static async getDisponibles() {
    console.log('🔍 [Ejemplar.getDisponibles] Iniciando consulta...');
    
    try {
      // MÉTODO 1: Primero obtener ejemplares disponibles SIN JOIN
      const [ejemplares] = await db.query(`
        SELECT * FROM ejemplar 
        WHERE TRIM(estado) = 'disponible'
        ORDER BY id
      `);
      
      console.log('✅ Ejemplares disponibles encontrados:', ejemplares.length);
      
      if (ejemplares.length === 0) {
        console.log('⚠️ No hay ejemplares con estado disponible');
        return [];
      }
      
      // MÉTODO 2: Ahora obtener los datos de los libros manualmente
      const resultado = [];
      
      for (const ejemplar of ejemplares) {
        console.log(`📖 Buscando libro para ejemplar ${ejemplar.id} (id_libro: ${ejemplar.id_libro})`);
        
        const [libro] = await db.query(
          'SELECT * FROM libro WHERE id = ?',
          [ejemplar.id_libro]
        );
        
        if (libro.length > 0) {
          console.log(`✅ Libro encontrado: ${libro[0].titulo}`);
          resultado.push({
            id: ejemplar.id,
            id_libro: ejemplar.id_libro,
            estado: ejemplar.estado,
            observaciones: ejemplar.observaciones,
            titulo: libro[0].titulo,
            autor: libro[0].autor,
            isbn: libro[0].isbn
          });
        } else {
          console.log(`⚠️ No se encontró libro con id ${ejemplar.id_libro}`);
          // Incluir de todas formas pero sin datos del libro
          resultado.push({
            id: ejemplar.id,
            id_libro: ejemplar.id_libro,
            estado: ejemplar.estado,
            observaciones: ejemplar.observaciones,
            titulo: `[Libro no encontrado - ID: ${ejemplar.id_libro}]`,
            autor: 'N/A',
            isbn: 'N/A'
          });
        }
      }
      
      console.log('✅ Total de resultados:', resultado.length);
      console.log('📦 Primer resultado:', JSON.stringify(resultado[0], null, 2));
      
      return resultado;
      
    } catch (error) {
      console.error('❌ [Ejemplar.getDisponibles] Error:', error.message);
      console.error('Stack:', error.stack);
      throw error;
    }
  }

  static async create(data) {
    const { id_libro, observaciones } = data;
    const [result] = await db.query(
      'INSERT INTO ejemplar (id_libro, observaciones) VALUES (?, ?)',
      [id_libro, observaciones || null]
    );
    return result.insertId;
  }

  static async update(id, data) {
    const { estado, observaciones } = data;
    const [result] = await db.query(
      'UPDATE ejemplar SET estado = ?, observaciones = ? WHERE id = ?',
      [estado, observaciones, id]
    );
    return result.affectedRows;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM ejemplar WHERE id = ?', [id]);
    return result.affectedRows;
  }

  static async cambiarEstado(id, nuevoEstado) {
    const [result] = await db.query(
      'UPDATE ejemplar SET estado = ? WHERE id = ?',
      [nuevoEstado, id]
    );
    return result.affectedRows;
  }
}

module.exports = Ejemplar;




