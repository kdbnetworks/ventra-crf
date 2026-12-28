<?php

namespace Tests\Feature;

use Tests\TestCase;

class SimuladorTest extends TestCase
{
    /**
     * A rota / serve a página do simulador em português, com o ponto de montagem do console.
     */
    public function test_a_raiz_serve_o_simulador(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('<html lang="pt-BR">', false)
            ->assertSee('<title>Reserva Funcional Respiratória</title>', false)
            ->assertSee('<div id="app"></div>', false);
    }
}
