<?php
header('Content-Type: application/json; charset=utf-8');

$arquivo = __DIR__ . '/history.json';

// Se não existir ainda, cria vazio e retorna []
if (!file_exists($arquivo)) {
    file_put_contents($arquivo, '[]');
    echo json_encode([]);
    exit;
}

$conteudo = file_get_contents($arquivo);
$dados = json_decode($conteudo, true);

if (!is_array($dados)) {
    $dados = [];
}

echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
