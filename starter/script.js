/**
 * ============================================
 * PROYECTO SEMANA 03 - SISTEMA DE GESTIÓN CON POO
 * Plataforma de Microcréditos - MicroCredit Manager
 * ============================================
 *
 * Dominio: Plataforma de Microcréditos
 * Clases base → productos financieros (créditos, préstamos, etc.)
 * Clases de roles → clientes y asesores
 * Sistema principal → gestión integral de la plataforma
 * ============================================
 */

// ============================================
// CLASE BASE - FinancialProduct (Producto Financiero)
// ============================================
/**
 * Clase base abstracta para todos los productos financieros.
 * Implementa encapsulación con campos privados.
 */
class FinancialProduct {
  // Campos privados del producto financiero
  #id;
  #name;
  #active;
  #location; // Sucursal o zona donde aplica
  #dateCreated;
  #amount; // Monto del producto
  #interestRate; // Tasa de interés

  /**
   * Constructor de la clase base
   * @param {string} name - Nombre del producto
   * @param {string} location - Sucursal o zona
   * @param {number} amount - Monto en pesos
   * @param {number} interestRate - Tasa de interés (%)
   */
  constructor(name, location, amount, interestRate) {
    this.#id = crypto.randomUUID();
    this.#name = name;
    this.#location = location;
    this.#amount = amount;
    this.#interestRate = interestRate;
    this.#active = true;
    this.#dateCreated = new Date().toISOString();
  }

  // ============================================
  // GETTERS - Acceso controlado a propiedades
  // ============================================

  /** Retorna el ID único del producto */
  get id() {
    return this.#id;
  }

  /** Retorna el nombre del producto */
  get name() {
    return this.#name;
  }

  /** Retorna si el producto está activo */
  get isActive() {
    return this.#active;
  }

  /** Retorna la sucursal o zona */
  get location() {
    return this.#location;
  }

  /** Retorna la fecha de creación */
  get dateCreated() {
    return this.#dateCreated;
  }

  /** Retorna el monto del producto */
  get amount() {
    return this.#amount;
  }

  /** Retorna la tasa de interés */
  get interestRate() {
    return this.#interestRate;
  }

  // ============================================
  // SETTERS - Modificación controlada con validación
  // ============================================

  /**
   * Establece la ubicación con validación
   * @param {string} value - Nueva sucursal/zona
   */
  set location(value) {
    if (!value || value.trim() === '') {
      throw new Error('La ubicación/sucursal no puede estar vacía');
    }
    this.#location = value.trim();
  }

  /**
   * Establece el monto con validación
   * @param {number} value - Nuevo monto
   */
  set amount(value) {
    if (typeof value !== 'number' || value <= 0) {
      throw new Error('El monto debe ser un número positivo');
    }
    this.#amount = value;
  }

  // ============================================
  // MÉTODOS DE INSTANCIA
  // ============================================

  /**
   * Activa el producto financiero
   * @returns {Object} Resultado de la operación
   */
  activate() {
    if (this.#active) {
      return { success: false, message: 'El producto ya está activo' };
    }
    this.#active = true;
    return { success: true, message: 'Producto activado correctamente' };
  }

  /**
   * Desactiva el producto financiero
   * @returns {Object} Resultado de la operación
   */
  deactivate() {
    if (!this.#active) {
      return { success: false, message: 'El producto ya está inactivo' };
    }
    this.#active = false;
    return { success: true, message: 'Producto desactivado correctamente' };
  }

  /**
   * Formatea el monto como moneda colombiana
   * @returns {string} Monto formateado
   */
  formatAmount() {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(this.#amount);
  }

  /**
   * Método abstracto - DEBE ser sobrescrito en clases hijas
   * @returns {Object} Información del producto
   */
  getInfo() {
    throw new Error('El método getInfo() debe ser implementado en la clase hija');
  }

  /**
   * Retorna el tipo de producto (nombre de la clase)
   * @returns {string} Nombre del constructor
   */
  getType() {
    return this.constructor.name;
  }
}

// ============================================
// CLASES DERIVADAS - Tipos de Productos Financieros
// ============================================

/**
 * Microcrédito - Crédito para microempresarios y emprendedores
 * Monto entre $100.000 y $5.000.000
 */
class Microcredit extends FinancialProduct {
  #term; // Plazo en meses
  #purpose; // Propósito: capital de trabajo, equipos, etc.
  #collateral; // Garantía requerida

  /**
   * @param {string} name - Nombre del microcrédito
   * @param {string} location - Sucursal
   * @param {number} amount - Monto
   * @param {number} interestRate - Tasa de interés mensual (%)
   * @param {number} term - Plazo en meses
   * @param {string} purpose - Propósito del crédito
   * @param {string} collateral - Tipo de garantía
   */
  constructor(name, location, amount, interestRate, term, purpose, collateral) {
    super(name, location, amount, interestRate);
    this.#term = term;
    this.#purpose = purpose;
    this.#collateral = collateral;
  }

  get term() { return this.#term; }
  get purpose() { return this.#purpose; }
  get collateral() { return this.#collateral; }

  /**
   * Calcula la cuota mensual aproximada
   * @returns {number} Cuota mensual
   */
  calculateMonthlyPayment() {
    const tasaMensual = this.interestRate / 100;
    const cuota =
      (this.amount * tasaMensual * Math.pow(1 + tasaMensual, this.#term)) /
      (Math.pow(1 + tasaMensual, this.#term) - 1);
    return Math.round(cuota);
  }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      type: this.getType(),
      location: this.location,
      amount: this.amount,
      amountFormatted: this.formatAmount(),
      interestRate: this.interestRate,
      term: this.#term,
      purpose: this.#purpose,
      collateral: this.#collateral,
      monthlyPayment: this.calculateMonthlyPayment(),
      active: this.isActive,
      dateCreated: this.dateCreated
    };
  }
}

/**
 * CreditLine - Línea de crédito rotativa para negocios establecidos
 */
class CreditLine extends FinancialProduct {
  #availableBalance; // Saldo disponible
  #category; // Categoría: oro, platino, básica
  #renewalDate; // Fecha de renovación

  /**
   * @param {string} name - Nombre de la línea
   * @param {string} location - Sucursal
   * @param {number} amount - Cupo total
   * @param {number} interestRate - Tasa de interés (%)
   * @param {string} category - Categoría de la línea
   * @param {string} renewalDate - Fecha de renovación
   */
  constructor(name, location, amount, interestRate, category, renewalDate) {
    super(name, location, amount, interestRate);
    this.#availableBalance = amount; // Al inicio el saldo disponible es el cupo total
    this.#category = category;
    this.#renewalDate = renewalDate;
  }

  get availableBalance() { return this.#availableBalance; }
  get category() { return this.#category; }
  get renewalDate() { return this.#renewalDate; }

  /**
   * Realiza un retiro de la línea de crédito
   * @param {number} withdrawAmount - Monto a retirar
   * @returns {Object} Resultado de la operación
   */
  withdraw(withdrawAmount) {
    if (withdrawAmount > this.#availableBalance) {
      return { success: false, message: 'Saldo insuficiente en la línea de crédito' };
    }
    this.#availableBalance -= withdrawAmount;
    return { success: true, message: `Retiro de ${withdrawAmount} realizado exitosamente` };
  }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      type: this.getType(),
      location: this.location,
      amount: this.amount,
      amountFormatted: this.formatAmount(),
      interestRate: this.interestRate,
      availableBalance: this.#availableBalance,
      category: this.#category,
      renewalDate: this.#renewalDate,
      active: this.isActive,
      dateCreated: this.dateCreated
    };
  }
}

/**
 * EmergencyLoan - Préstamo de emergencia de desembolso rápido
 */
class EmergencyLoan extends FinancialProduct {
  #disbursementTime; // Tiempo de desembolso en horas
  #requiresDocuments; // Si requiere documentos adicionales
  #priority; // Prioridad: alta, media, baja

  /**
   * @param {string} name - Nombre del préstamo
   * @param {string} location - Sucursal
   * @param {number} amount - Monto
   * @param {number} interestRate - Tasa de interés (%)
   * @param {number} disbursementTime - Tiempo de desembolso en horas
   * @param {boolean} requiresDocuments - Si requiere documentos
   * @param {string} priority - Nivel de prioridad
   */
  constructor(name, location, amount, interestRate, disbursementTime, requiresDocuments, priority) {
    super(name, location, amount, interestRate);
    this.#disbursementTime = disbursementTime;
    this.#requiresDocuments = requiresDocuments;
    this.#priority = priority;
  }

  get disbursementTime() { return this.#disbursementTime; }
  get requiresDocuments() { return this.#requiresDocuments; }
  get priority() { return this.#priority; }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      type: this.getType(),
      location: this.location,
      amount: this.amount,
      amountFormatted: this.formatAmount(),
      interestRate: this.interestRate,
      disbursementTime: this.#disbursementTime,
      requiresDocuments: this.#requiresDocuments,
      priority: this.#priority,
      active: this.isActive,
      dateCreated: this.dateCreated
    };
  }
}

// ============================================
// CLASE PERSON - Base para usuarios del sistema
// ============================================
/**
 * Clase base para todos los usuarios de la plataforma de microcréditos.
 */
class Person {
  #id;
  #name;
  #email;
  #registrationDate;

  constructor(name, email) {
    this.#id = crypto.randomUUID();
    this.#name = name;
    this.#email = email;
    this.#registrationDate = new Date().toISOString();
  }

  get id() { return this.#id; }
  get name() { return this.#name; }
  get email() { return this.#email; }
  get registrationDate() { return this.#registrationDate; }

  /** Establece el email con validación de formato */
  set email(value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      throw new Error('Formato de email inválido');
    }
    this.#email = value;
  }

  /** Retorna la información básica del usuario */
  getInfo() {
    return {
      id: this.#id,
      name: this.#name,
      email: this.#email,
      registrationDate: this.#registrationDate
    };
  }

  /** Retorna el tipo de usuario */
  getType() {
    return this.constructor.name;
  }
}

// ============================================
// CLASES DE ROLES - Usuarios especializados
// ============================================

/**
 * Client - Cliente solicitante de microcréditos
 */
class Client extends Person {
  #documentId; // Cédula o NIT
  #creditScore; // Puntaje crediticio (0-1000)
  #activeLoans; // Lista de créditos activos

  /**
   * @param {string} name - Nombre completo
   * @param {string} email - Correo electrónico
   * @param {string} documentId - Cédula o NIT
   * @param {number} creditScore - Puntaje crediticio inicial
   */
  constructor(name, email, documentId, creditScore = 500) {
    super(name, email);
    this.#documentId = documentId;
    this.#creditScore = creditScore;
    this.#activeLoans = [];
  }

  get documentId() { return this.#documentId; }
  get creditScore() { return this.#creditScore; }
  get activeLoans() { return [...this.#activeLoans]; }

  /**
   * Registra un nuevo crédito activo para el cliente
   * @param {string} loanId - ID del crédito
   */
  addLoan(loanId) {
    this.#activeLoans.push(loanId);
  }

  /**
   * Actualiza el puntaje crediticio
   * @param {number} points - Puntos a sumar o restar
   */
  updateCreditScore(points) {
    this.#creditScore = Math.max(0, Math.min(1000, this.#creditScore + points));
  }

  getInfo() {
    return {
      ...super.getInfo(),
      documentId: this.#documentId,
      creditScore: this.#creditScore,
      activeLoans: this.#activeLoans.length,
      type: this.getType()
    };
  }
}

/**
 * Advisor - Asesor financiero de la plataforma
 */
class Advisor extends Person {
  #employeeCode; // Código de empleado
  #specialty; // Especialidad: microcréditos, líneas de crédito, etc.
  #assignedClients; // Clientes asignados

  /**
   * @param {string} name - Nombre completo
   * @param {string} email - Correo electrónico
   * @param {string} employeeCode - Código de empleado
   * @param {string} specialty - Área de especialidad
   */
  constructor(name, email, employeeCode, specialty) {
    super(name, email);
    this.#employeeCode = employeeCode;
    this.#specialty = specialty;
    this.#assignedClients = [];
  }

  get employeeCode() { return this.#employeeCode; }
  get specialty() { return this.#specialty; }
  get assignedClients() { return [...this.#assignedClients]; }

  /**
   * Asigna un cliente al asesor
   * @param {string} clientId - ID del cliente
   */
  assignClient(clientId) {
    this.#assignedClients.push(clientId);
  }

  getInfo() {
    return {
      ...super.getInfo(),
      employeeCode: this.#employeeCode,
      specialty: this.#specialty,
      assignedClients: this.#assignedClients.length,
      type: this.getType()
    };
  }
}

// ============================================
// CLASE PRINCIPAL DEL SISTEMA - MicrocreditPlatform
// ============================================
/**
 * Clase principal que gestiona todos los productos y usuarios de la
 * plataforma de microcréditos.
 */
class MicrocreditPlatform {
  // Campos privados para almacenar datos
  #items = [];
  #users = [];
  #transactions = [];

  // Static block: configuración inicial al cargar la clase
  static {
    MicrocreditPlatform.VERSION = '1.0.0';
    MicrocreditPlatform.MAX_ITEMS = 1000;
    MicrocreditPlatform.SYSTEM_NAME = 'MicroCredit Manager';
    console.log(`💰 Sistema ${MicrocreditPlatform.SYSTEM_NAME} v${MicrocreditPlatform.VERSION} cargado`);
  }

  /**
   * Valida si un ID tiene formato correcto
   * @param {string} id - ID a validar
   * @returns {boolean} Si es válido
   */
  static isValidId(id) {
    return typeof id === 'string' && id.length > 0;
  }

  /**
   * Genera un ID único
   * @returns {string} ID único
   */
  static generateId() {
    return crypto.randomUUID();
  }

  // ============================================
  // MÉTODOS CRUD PARA PRODUCTOS
  // ============================================

  /**
   * Agrega un nuevo producto financiero al sistema
   * @param {FinancialProduct} item - Producto a agregar
   * @returns {Object} Resultado de la operación
   */
  addItem(item) {
    if (!(item instanceof FinancialProduct)) {
      return { success: false, message: 'El producto debe ser instancia de FinancialProduct' };
    }
    if (this.#items.length >= MicrocreditPlatform.MAX_ITEMS) {
      return { success: false, message: 'Límite de productos alcanzado' };
    }
    this.#items.push(item);
    this.#transactions.push({
      id: crypto.randomUUID(),
      type: 'CREACION',
      productId: item.id,
      productName: item.name,
      date: new Date().toISOString(),
      description: `Producto "${item.name}" creado en ${item.location}`
    });
    return { success: true, message: 'Producto agregado correctamente', item };
  }

  /**
   * Elimina un producto por su ID
   * @param {string} id - ID del producto
   * @returns {Object} Resultado de la operación
   */
  removeItem(id) {
    const index = this.#items.findIndex(item => item.id === id);
    if (index === -1) {
      return { success: false, message: 'Producto no encontrado' };
    }
    const removed = this.#items.splice(index, 1)[0];
    this.#transactions.push({
      id: crypto.randomUUID(),
      type: 'ELIMINACION',
      productId: removed.id,
      productName: removed.name,
      date: new Date().toISOString(),
      description: `Producto "${removed.name}" eliminado del sistema`
    });
    return { success: true, message: 'Producto eliminado', item: removed };
  }

  /**
   * Busca un producto por su ID
   * @param {string} id - ID del producto
   * @returns {FinancialProduct|null} Producto encontrado o null
   */
  findItem(id) {
    return this.#items.find(item => item.id === id) ?? null;
  }

  /**
   * Retorna todos los productos
   * @returns {Array} Copia del array de productos
   */
  getAllItems() {
    return [...this.#items];
  }

  // ============================================
  // MÉTODOS DE BÚSQUEDA Y FILTRADO
  // ============================================

  /**
   * Busca productos por nombre (case-insensitive)
   * @param {string} query - Texto a buscar
   * @returns {Array} Productos que coinciden
   */
  searchByName(query) {
    const searchTerm = query.toLowerCase();
    return this.#items.filter(item =>
      item.name.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Filtra productos por tipo (clase)
   * @param {string} type - Nombre de la clase
   * @returns {Array} Productos del tipo especificado
   */
  filterByType(type) {
    return this.#items.filter(item => item.getType() === type);
  }

  /**
   * Filtra productos por estado activo
   * @param {boolean} active - Estado a filtrar
   * @returns {Array} Productos con el estado especificado
   */
  filterByStatus(active) {
    return this.#items.filter(item => item.isActive === active);
  }

  // ============================================
  // MÉTODOS DE ESTADÍSTICAS
  // ============================================

  /**
   * Calcula estadísticas del sistema
   * @returns {Object} Estadísticas generales
   */
  getStats() {
    const total = this.#items.length;
    const active = this.#items.filter(item => item.isActive).length;
    const inactive = total - active;

    // Contar por tipo usando reduce
    const byType = this.#items.reduce((acc, item) => {
      const type = item.getType();
      acc[type] = (acc[type] ?? 0) + 1;
      return acc;
    }, {});

    // Suma total de montos usando reduce
    const totalAmount = this.#items.reduce((acc, item) => acc + item.amount, 0);

    return {
      total,
      active,
      inactive,
      byType,
      totalAmount,
      users: this.#users.length,
      transactions: this.#transactions.length
    };
  }

  // ============================================
  // MÉTODOS PARA USUARIOS
  // ============================================

  /**
   * Registra un nuevo usuario
   * @param {Person} user - Usuario a registrar
   * @returns {Object} Resultado de la operación
   */
  addUser(user) {
    if (!(user instanceof Person)) {
      return { success: false, message: 'Debe ser instancia de Person' };
    }
    this.#users.push(user);
    return { success: true, message: 'Usuario registrado correctamente' };
  }

  /**
   * Busca un usuario por email
   * @param {string} email - Email del usuario
   * @returns {Person|null} Usuario encontrado o null
   */
  findUserByEmail(email) {
    return this.#users.find(user => user.email === email) ?? null;
  }

  /** Retorna todos los usuarios */
  getAllUsers() {
    return [...this.#users];
  }

  /** Retorna todas las transacciones */
  getAllTransactions() {
    return [...this.#transactions];
  }
}

// ============================================
// INSTANCIA DEL SISTEMA Y DATOS DE PRUEBA
// ============================================

// Instancia principal del sistema
const system = new MicrocreditPlatform();

// Datos de prueba - Productos financieros
const microcredito1 = new Microcredit(
  'Crédito Emprendedor Básico', 'Sucursal Norte', 2000000, 2.5, 24, 'Capital de trabajo', 'Codeudor'
);
const microcredito2 = new Microcredit(
  'Crédito Mujer Emprendedora', 'Sucursal Sur', 3500000, 2.2, 36, 'Compra de equipos', 'Prenda'
);
const lineaCredito1 = new CreditLine(
  'Línea Comercial Platino', 'Sucursal Centro', 10000000, 1.8, 'Platino', '2025-12-31'
);
const lineaCredito2 = new CreditLine(
  'Línea Capital Oro', 'Sucursal Norte', 5000000, 2.0, 'Oro', '2025-06-30'
);
const prestamEmergencia1 = new EmergencyLoan(
  'Préstamo Urgente 24H', 'Sucursal Sur', 500000, 3.5, 24, false, 'alta'
);
const prestamEmergencia2 = new EmergencyLoan(
  'Préstamo Exprés', 'Sucursal Centro', 1000000, 3.0, 48, true, 'media'
);

// Agregar productos al sistema
system.addItem(microcredito1);
system.addItem(microcredito2);
system.addItem(lineaCredito1);
system.addItem(lineaCredito2);
system.addItem(prestamEmergencia1);
system.addItem(prestamEmergencia2);

// Datos de prueba - Usuarios
const cliente1 = new Client('María García López', 'maria.garcia@email.com', '1098765432', 720);
const cliente2 = new Client('Carlos Rodríguez', 'carlos.rodriguez@email.com', '1087654321', 580);
const asesor1 = new Advisor('Ana Martínez', 'ana.martinez@microcredit.com', 'EMP-001', 'Microcréditos');
const asesor2 = new Advisor('Luis Pérez', 'luis.perez@microcredit.com', 'EMP-002', 'Líneas de Crédito');

system.addUser(cliente1);
system.addUser(cliente2);
system.addUser(asesor1);
system.addUser(asesor2);

// ============================================
// REFERENCIAS AL DOM
// ============================================

const itemList = document.getElementById('item-list');
const statsContainer = document.getElementById('stats-container');
const filterType = document.getElementById('filter-type');
const filterStatus = document.getElementById('filter-status');
const searchInput = document.getElementById('search-input');
const userList = document.getElementById('user-list');
const transactionList = document.getElementById('transaction-list');
const statsDetails = document.getElementById('stats-details');

// Modales
const itemModal = document.getElementById('item-modal');
const userModal = document.getElementById('user-modal');
const itemForm = document.getElementById('item-form');
const userForm = document.getElementById('user-form');

// ============================================
// FUNCIONES DE RENDERIZADO
// ============================================

/**
 * Renderiza un producto financiero individual
 * @param {FinancialProduct} item - Producto a renderizar
 * @returns {string} HTML del producto
 */
const renderItem = item => {
  const info = item.getInfo();
  const typeLabels = {
    Microcredit: { label: 'Microcrédito', emoji: '🏦', color: 'badge-micro' },
    CreditLine: { label: 'Línea de Crédito', emoji: '💳', color: 'badge-line' },
    EmergencyLoan: { label: 'Préstamo Urgente', emoji: '⚡', color: 'badge-emergency' }
  };
  const typeInfo = typeLabels[item.getType()] || { label: item.getType(), emoji: '📋', color: '' };

  // Campos extra según el tipo
  let extraInfo = '';
  if (item instanceof Microcredit) {
    const cuota = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(item.calculateMonthlyPayment());
    extraInfo = `
      <p><span class="detail-label">Plazo:</span> ${item.term} meses</p>
      <p><span class="detail-label">Propósito:</span> ${item.purpose}</p>
      <p><span class="detail-label">Cuota aprox.:</span> <strong>${cuota}/mes</strong></p>
    `;
  } else if (item instanceof CreditLine) {
    const saldo = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(item.availableBalance);
    extraInfo = `
      <p><span class="detail-label">Categoría:</span> ${item.category}</p>
      <p><span class="detail-label">Saldo disponible:</span> <strong>${saldo}</strong></p>
      <p><span class="detail-label">Renovación:</span> ${item.renewalDate}</p>
    `;
  } else if (item instanceof EmergencyLoan) {
    extraInfo = `
      <p><span class="detail-label">Desembolso:</span> ${item.disbursementTime}h</p>
      <p><span class="detail-label">Prioridad:</span> <span class="priority-${item.priority}">${item.priority.toUpperCase()}</span></p>
      <p><span class="detail-label">Documentos:</span> ${item.requiresDocuments ? 'Requeridos' : 'No requeridos'}</p>
    `;
  }

  return `
    <div class="item-card ${item.isActive ? '' : 'inactive'}" data-id="${item.id}">
      <div class="item-header">
        <span class="item-emoji">${typeInfo.emoji}</span>
        <div class="item-title">
          <h3>${item.name}</h3>
          <span class="badge ${typeInfo.color}">${typeInfo.label}</span>
        </div>
        <span class="status-dot ${item.isActive ? 'active' : 'inactive'}"></span>
      </div>
      <div class="item-body">
        <div class="item-amount">${item.formatAmount()}</div>
        <div class="item-details">
          <p><span class="detail-label">Tasa:</span> ${item.interestRate}% mensual</p>
          <p><span class="detail-label">Sucursal:</span> ${item.location}</p>
          ${extraInfo}
        </div>
      </div>
      <div class="item-footer">
        <span class="date-label">Creado: ${new Date(item.dateCreated).toLocaleDateString('es-CO')}</span>
        <div class="item-actions">
          <button class="btn-toggle btn-sm ${item.isActive ? 'btn-warning' : 'btn-success'}" data-id="${item.id}">
            ${item.isActive ? '⏸ Desactivar' : '▶ Activar'}
          </button>
          <button class="btn-delete btn-sm btn-danger" data-id="${item.id}">🗑 Eliminar</button>
        </div>
      </div>
    </div>
  `;
};

/**
 * Renderiza la lista completa de productos
 * @param {Array} items - Array de productos
 */
const renderItems = (items = []) => {
  const emptyState = document.getElementById('empty-state');
  if (items.length === 0) {
    itemList.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  itemList.innerHTML = items.map(renderItem).join('');
};

/**
 * Renderiza un usuario individual
 * @param {Person} user - Usuario a renderizar
 * @returns {string} HTML del usuario
 */
const renderUser = user => {
  const info = user.getInfo();
  const isClient = user instanceof Client;
  const isAdvisor = user instanceof Advisor;

  let extraInfo = '';
  if (isClient) {
    const scoreClass = user.creditScore >= 700 ? 'score-good' : user.creditScore >= 500 ? 'score-mid' : 'score-low';
    extraInfo = `
      <p><span class="detail-label">Cédula:</span> ${user.documentId}</p>
      <p><span class="detail-label">Score crediticio:</span> <span class="${scoreClass}">${user.creditScore}/1000</span></p>
      <p><span class="detail-label">Créditos activos:</span> ${user.activeLoans.length}</p>
    `;
  } else if (isAdvisor) {
    extraInfo = `
      <p><span class="detail-label">Código:</span> ${user.employeeCode}</p>
      <p><span class="detail-label">Especialidad:</span> ${user.specialty}</p>
      <p><span class="detail-label">Clientes asignados:</span> ${user.assignedClients.length}</p>
    `;
  }

  return `
    <div class="user-card" data-id="${user.id}">
      <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
      <div class="user-info">
        <h3>${user.name}</h3>
        <span class="badge ${isClient ? 'badge-client' : 'badge-advisor'}">${isClient ? '👤 Cliente' : '🎯 Asesor'}</span>
        <p class="user-email">📧 ${user.email}</p>
        ${extraInfo}
      </div>
    </div>
  `;
};

/**
 * Renderiza la lista de usuarios
 */
const renderUsers = () => {
  const users = system.getAllUsers();
  if (users.length === 0) {
    userList.innerHTML = '<p class="empty-msg">No hay usuarios registrados</p>';
    return;
  }
  userList.innerHTML = users.map(renderUser).join('');
};

/**
 * Renderiza el historial de transacciones
 */
const renderTransactions = () => {
  const transactions = system.getAllTransactions();
  if (transactions.length === 0) {
    transactionList.innerHTML = '<p class="empty-msg">No hay transacciones registradas</p>';
    return;
  }
  transactionList.innerHTML = transactions.map(t => `
    <div class="transaction-row">
      <span class="tx-type tx-${t.type.toLowerCase()}">${t.type}</span>
      <span class="tx-desc">${t.description}</span>
      <span class="tx-date">${new Date(t.date).toLocaleString('es-CO')}</span>
    </div>
  `).reverse().join('');
};

/**
 * Renderiza las estadísticas
 */
const renderStats = () => {
  const stats = system.getStats();

  document.getElementById('stat-total').textContent = stats.total;
  document.getElementById('stat-active').textContent = stats.active;
  document.getElementById('stat-inactive').textContent = stats.inactive;
  document.getElementById('stat-users').textContent = stats.users;

  // Estadísticas detalladas por tipo
  const typeLabels = {
    Microcredit: '🏦 Microcréditos',
    CreditLine: '💳 Líneas de Crédito',
    EmergencyLoan: '⚡ Préstamos Urgentes'
  };

  const totalFormatted = new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', minimumFractionDigits: 0
  }).format(stats.totalAmount);

  statsDetails.innerHTML = `
    <div class="stats-breakdown">
      <h3>📊 Distribución por Tipo</h3>
      <div class="breakdown-grid">
        ${Object.entries(stats.byType).map(([type, count]) => `
          <div class="breakdown-item">
            <span class="breakdown-label">${typeLabels[type] || type}</span>
            <span class="breakdown-count">${count}</span>
          </div>
        `).join('')}
      </div>
      <div class="total-amount-stat">
        <span>💰 Cartera total:</span>
        <strong>${totalFormatted}</strong>
      </div>
      <div class="total-amount-stat">
        <span>🔄 Transacciones:</span>
        <strong>${stats.transactions}</strong>
      </div>
    </div>
  `;
};

// ============================================
// CAMPOS DINÁMICOS DEL FORMULARIO
// ============================================

/**
 * Muestra campos dinámicos según el tipo de producto seleccionado
 * @param {string} type - Tipo de producto
 */
const renderDynamicFields = type => {
  const container = document.getElementById('dynamic-fields');
  if (!type) {
    container.innerHTML = '';
    return;
  }

  const fieldsByType = {
    Microcredit: `
      <div class="form-group">
        <label for="item-term">Plazo (meses) *</label>
        <input type="number" id="item-term" min="3" max="60" placeholder="Ej: 24" />
      </div>
      <div class="form-group">
        <label for="item-purpose">Propósito *</label>
        <select id="item-purpose">
          <option value="">Selecciona...</option>
          <option value="Capital de trabajo">Capital de trabajo</option>
          <option value="Compra de equipos">Compra de equipos</option>
          <option value="Infraestructura">Infraestructura</option>
          <option value="Inventario">Inventario</option>
        </select>
      </div>
      <div class="form-group">
        <label for="item-collateral">Garantía *</label>
        <select id="item-collateral">
          <option value="">Selecciona...</option>
          <option value="Codeudor">Codeudor</option>
          <option value="Prenda">Prenda</option>
          <option value="Hipoteca">Hipoteca</option>
          <option value="Sin garantía">Sin garantía</option>
        </select>
      </div>
    `,
    CreditLine: `
      <div class="form-group">
        <label for="item-category">Categoría *</label>
        <select id="item-category">
          <option value="">Selecciona...</option>
          <option value="Básica">Básica</option>
          <option value="Oro">Oro</option>
          <option value="Platino">Platino</option>
        </select>
      </div>
      <div class="form-group">
        <label for="item-renewal">Fecha de Renovación *</label>
        <input type="date" id="item-renewal" />
      </div>
    `,
    EmergencyLoan: `
      <div class="form-group">
        <label for="item-disbursement">Tiempo de desembolso (horas) *</label>
        <input type="number" id="item-disbursement" min="1" max="72" placeholder="Ej: 24" />
      </div>
      <div class="form-group">
        <label for="item-priority">Prioridad *</label>
        <select id="item-priority">
          <option value="">Selecciona...</option>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>
      </div>
      <div class="form-group checkbox-group">
        <label>
          <input type="checkbox" id="item-docs" />
          Requiere documentos adicionales
        </label>
      </div>
    `
  };

  container.innerHTML = fieldsByType[type] || '';
};

// ============================================
// EVENT HANDLERS
// ============================================

/**
 * Maneja el envío del formulario de productos
 */
const handleFormSubmit = e => {
  e.preventDefault();

  const type = document.getElementById('item-type').value;
  const name = document.getElementById('item-name').value.trim();
  const location = document.getElementById('item-location').value.trim();
  const amount = parseFloat(document.getElementById('item-amount').value);
  const interestRate = parseFloat(document.getElementById('item-interest').value);

  if (!type || !name || !location || isNaN(amount) || isNaN(interestRate)) {
    alert('Por favor completa todos los campos obligatorios.');
    return;
  }

  let newItem;

  try {
    if (type === 'Microcredit') {
      const term = parseInt(document.getElementById('item-term').value);
      const purpose = document.getElementById('item-purpose').value;
      const collateral = document.getElementById('item-collateral').value;
      if (!term || !purpose || !collateral) {
        alert('Completa todos los campos del microcrédito (plazo, propósito y garantía).');
        return;
      }
      newItem = new Microcredit(name, location, amount, interestRate, term, purpose, collateral);
    } else if (type === 'CreditLine') {
      const category = document.getElementById('item-category').value;
      const renewalDate = document.getElementById('item-renewal').value;
      if (!category || !renewalDate) {
        alert('Completa todos los campos de la línea de crédito (categoría y fecha de renovación).');
        return;
      }
      newItem = new CreditLine(name, location, amount, interestRate, category, renewalDate);
    } else if (type === 'EmergencyLoan') {
      const disbursement = parseInt(document.getElementById('item-disbursement').value);
      const priority = document.getElementById('item-priority').value;
      const requiresDocs = document.getElementById('item-docs').checked;
      if (!disbursement || !priority) {
        alert('Completa todos los campos del préstamo urgente (tiempo de desembolso y prioridad).');
        return;
      }
      newItem = new EmergencyLoan(name, location, amount, interestRate, disbursement, requiresDocs, priority);
    }

    if (newItem) {
      const result = system.addItem(newItem);
      if (result.success) {
        itemForm.reset();
        document.getElementById('dynamic-fields').innerHTML = '';
        itemModal.style.display = 'none';
        handleFilterChange();
        renderStats();
        renderTransactions();
      }
    }
  } catch (err) {
    alert(`Error al crear el producto: ${err.message}`);
  }
};

/**
 * Maneja el envío del formulario de usuarios
 */
const handleUserFormSubmit = e => {
  e.preventDefault();

  const role = document.getElementById('user-role').value;
  const name = document.getElementById('user-name').value.trim();
  const email = document.getElementById('user-email').value.trim();

  if (!role || !name || !email) {
    alert('Por favor completa todos los campos.');
    return;
  }

  try {
    let newUser;
    if (role === 'Client') {
      const docId = document.getElementById('user-doc').value.trim();
      newUser = new Client(name, email, docId);
    } else if (role === 'Advisor') {
      const empCode = document.getElementById('user-empcode').value.trim();
      const specialty = document.getElementById('user-specialty').value;
      newUser = new Advisor(name, email, empCode, specialty);
    }

    if (newUser) {
      const result = system.addUser(newUser);
      if (result.success) {
        userForm.reset();
        document.getElementById('user-dynamic-fields').innerHTML = '';
        userModal.style.display = 'none';
        renderUsers();
        renderStats();
      }
    }
  } catch (err) {
    alert(`Error al registrar el usuario: ${err.message}`);
  }
};

/**
 * Maneja cambios en los filtros del catálogo
 */
const handleFilterChange = () => {
  let filtered = system.getAllItems();

  const typeValue = filterType.value;
  const statusValue = filterStatus.value;
  const searchValue = searchInput.value.trim();

  if (typeValue !== 'all') {
    filtered = filtered.filter(item => item.getType() === typeValue);
  }
  if (statusValue === 'active') {
    filtered = filtered.filter(item => item.isActive);
  } else if (statusValue === 'inactive') {
    filtered = filtered.filter(item => !item.isActive);
  }
  if (searchValue) {
    const term = searchValue.toLowerCase();
    filtered = filtered.filter(item => item.name.toLowerCase().includes(term));
  }

  renderItems(filtered);
};

/**
 * Maneja acciones en las tarjetas de productos (toggle, delete) usando event delegation
 */
const handleItemAction = e => {
  const target = e.target;
  const itemId = target.dataset.id;
  if (!itemId) return;

  if (target.classList.contains('btn-toggle')) {
    const item = system.findItem(itemId);
    if (!item) return;
    if (item.isActive) {
      item.deactivate();
    } else {
      item.activate();
    }
    handleFilterChange();
    renderStats();
  }

  if (target.classList.contains('btn-delete')) {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      system.removeItem(itemId);
      handleFilterChange();
      renderStats();
      renderTransactions();
    }
  }
};

/**
 * Muestra campos dinámicos en el formulario de usuario según el rol
 */
const handleUserRoleChange = () => {
  const role = document.getElementById('user-role').value;
  const container = document.getElementById('user-dynamic-fields');

  if (role === 'Client') {
    container.innerHTML = `
      <div class="form-group">
        <label for="user-doc">Cédula / NIT *</label>
        <input type="text" id="user-doc" placeholder="Ej: 1098765432" required />
      </div>
    `;
  } else if (role === 'Advisor') {
    container.innerHTML = `
      <div class="form-group">
        <label for="user-empcode">Código de empleado *</label>
        <input type="text" id="user-empcode" placeholder="Ej: EMP-003" required />
      </div>
      <div class="form-group">
        <label for="user-specialty">Especialidad *</label>
        <select id="user-specialty" required>
          <option value="">Selecciona...</option>
          <option value="Microcréditos">Microcréditos</option>
          <option value="Líneas de Crédito">Líneas de Crédito</option>
          <option value="Préstamos Urgentes">Préstamos Urgentes</option>
        </select>
      </div>
    `;
  } else {
    container.innerHTML = '';
  }
};

// ============================================
// EVENT LISTENERS
// ============================================

// Formulario de productos
itemForm.addEventListener('submit', handleFormSubmit);

// Cambio de tipo de producto → campos dinámicos
document.getElementById('item-type').addEventListener('change', e => {
  renderDynamicFields(e.target.value);
});

// Filtros del catálogo
filterType.addEventListener('change', handleFilterChange);
filterStatus.addEventListener('change', handleFilterChange);
searchInput.addEventListener('input', handleFilterChange);

// Acciones sobre las tarjetas (event delegation)
itemList.addEventListener('click', handleItemAction);

// Abrir/cerrar modal de productos
document.getElementById('add-item-btn').addEventListener('click', () => {
  itemModal.style.display = 'flex';
});
document.getElementById('close-modal').addEventListener('click', () => {
  itemModal.style.display = 'none';
  itemForm.reset();
  document.getElementById('dynamic-fields').innerHTML = '';
});
document.getElementById('cancel-btn').addEventListener('click', () => {
  itemModal.style.display = 'none';
  itemForm.reset();
  document.getElementById('dynamic-fields').innerHTML = '';
});

// Abrir/cerrar modal de usuarios
document.getElementById('add-user-btn').addEventListener('click', () => {
  userModal.style.display = 'flex';
});
document.getElementById('close-user-modal').addEventListener('click', () => {
  userModal.style.display = 'none';
  userForm.reset();
});
document.getElementById('cancel-user-btn').addEventListener('click', () => {
  userModal.style.display = 'none';
  userForm.reset();
});

// Formulario de usuarios
userForm.addEventListener('submit', handleUserFormSubmit);
document.getElementById('user-role').addEventListener('change', handleUserRoleChange);

// Cerrar modal haciendo clic fuera
window.addEventListener('click', e => {
  if (e.target === itemModal) {
    itemModal.style.display = 'none';
    itemForm.reset();
    document.getElementById('dynamic-fields').innerHTML = '';
  }
  if (e.target === userModal) {
    userModal.style.display = 'none';
    userForm.reset();
  }
});

// Navegación por pestañas
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const tabId = btn.dataset.tab;
    document.getElementById(tabId).classList.add('active');

    // Renderizar contenido según la pestaña activa
    if (tabId === 'users') renderUsers();
    if (tabId === 'transactions') renderTransactions();
    if (tabId === 'stats') renderStats();
  });
});

// ============================================
// INICIALIZACIÓN
// ============================================

/**
 * Inicializa la aplicación al cargar el DOM
 */
const init = () => {
  renderItems(system.getAllItems());
  renderStats();
  console.log('✅ MicroCredit Manager inicializado correctamente');
  console.log(`📦 Productos cargados: ${system.getAllItems().length}`);
  console.log(`👥 Usuarios registrados: ${system.getAllUsers().length}`);
};

document.addEventListener('DOMContentLoaded', init);
