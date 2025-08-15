/**
 * @file storage.js
 * @description Módulo para lidar com localStorage
 */

/**
 * Salva dados no localStorage
 * @param {string} chave 
 * @param {any} dados 
 */
export function salvarDados(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

/**
 * Carrega dados do localStorage
 * @param {string} chave 
 * @returns {any}
 */
export function carregarDados(chave) {
  return JSON.parse(localStorage.getItem(chave)) || [];
}
