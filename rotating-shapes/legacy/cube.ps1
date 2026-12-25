# ===== SETTINGS =====
$shape      = "sphere"   # see list below
$zoom       = 0.65
$speed      = 1.0
$fps        = 30
$showStatus = $true
$depthCull  = $true
$debug      = $true
# ====================
# --- ПРОВОЛОЧНЫЕ (wireframe) ---
# cube, tetrahedron, octahedron, icosahedron, dodecahedron, pyramid, star,
# torus, sphere, helix, dna, spring, mobius, trefoil, torusknot, heart,
# hyperboloid, klein, seashell, twisted, supershape, spikeball, wavetorus,
# spiralcone, flower, tesseract, figure8, rose, spiro, vortex, phi,
# menger, catenoid, helicoid, diamond, lissajous, lorenz, rossler, aizawa,
# thomas, halvorsen, tree,
# cuboctahedron, hexprism, enneper, saddle, vase, atom, saturn, astroid, chain, gear
# --- ОСОБЫЕ (particles) ---
# blackhole, galaxy,
# supernova, fountain, aurora, nebula, comet, tornado, wormhole, pulsar, snowfall, plasma

$specialShapes = @('blackhole','galaxy','supernova','fountain','aurora','nebula',
                   'comet','tornado','wormhole','pulsar','snowfall','plasma')
$isParticles   = $specialShapes -contains $shape

$NP = 0; $pR = $null; $pTh = $null; $pSp = $null; $pY = $null
$qx = $null; $qy = $null; $qz = $null; $qa = $null; $qb = $null; $qc = $null
$rng = New-Object System.Random
$V = $null; $E = $null; $nVerts = 0; $nEdges = 0

# ---------- helpers ----------
# Рёбра между вершинами, расстояние² которых <= maxD2
function Get-NearEdges([double[]]$P, [double]$maxD2) {
    $n = [int]($P.Length / 3)
    $out = [System.Collections.Generic.List[int]]::new()
    for ($i = 0; $i -lt $n; $i++) {
        for ($j = $i + 1; $j -lt $n; $j++) {
            $dx = $P[$i*3] - $P[$j*3]; $dy = $P[$i*3+1] - $P[$j*3+1]; $dz = $P[$i*3+2] - $P[$j*3+2]
            if (($dx*$dx + $dy*$dy + $dz*$dz) -le ($maxD2 + 1e-6)) { $out.Add($i); $out.Add($j) }
        }
    }
    return ,$out.ToArray()
}

# Рёбра сетки: вершина (i,j) имеет индекс i*gv+j
function Get-GridEdges([int]$gu, [int]$gv, [bool]$wu, [bool]$wv) {
    $out = [System.Collections.Generic.List[int]]::new()
    for ($i = 0; $i -lt $gu; $i++) {
        for ($j = 0; $j -lt $gv; $j++) {
            $a = $i * $gv + $j
            if ($j + 1 -lt $gv) { $out.Add($a); $out.Add($a + 1) } elseif ($wv) { $out.Add($a); $out.Add($i * $gv) }
            if ($i + 1 -lt $gu) { $out.Add($a); $out.Add($a + $gv) } elseif ($wu) { $out.Add($a); $out.Add($j) }
        }
    }
    return ,$out.ToArray()
}

# --- TREE helper (uses script scope) ---
$script:treeV = $null
$script:treeE = $null
function Add-Branch([int]$parent, [double]$bx, [double]$by, [double]$bz, [double]$elev, [double]$az, [double]$len, [int]$depth) {
    $dx = [Math]::Sin($elev) * [Math]::Cos($az)
    $dy = [Math]::Cos($elev)
    $dz = [Math]::Sin($elev) * [Math]::Sin($az)
    $ex = $bx + $dx * $len; $ey = $by + $dy * $len; $ez = $bz + $dz * $len
    $idx = [int]($script:treeV.Count / 3)
    [void]$script:treeV.Add($ex); [void]$script:treeV.Add($ey); [void]$script:treeV.Add($ez)
    [void]$script:treeE.Add($parent); [void]$script:treeE.Add($idx)
    if ($depth -le 0) { return }
    $tilt = 0.32
    $elevNew = $elev + $tilt
    if ($elevNew -gt 1.30) { $elevNew = 1.30 }
    for ($b = -1; $b -le 1; $b += 2) {
        $azNew = $az + $b * 0.62 + ($depth * 0.27)
        Add-Branch $idx $ex $ey $ez $elevNew $azNew ($len * 0.74) ($depth - 1)
    }
}

# ============================================================
$phi = (1.0 + [Math]::Sqrt(5.0)) / 2.0
$ip  = 1.0 / $phi

if ($isParticles) {
    if ($shape -eq "galaxy") {
        $NP = 900
        $pR = [double[]]::new($NP); $pTh = [double[]]::new($NP)
        $pSp = [double[]]::new($NP); $pY = [double[]]::new($NP)
        $bulgeN = [int]($NP * 0.18)
        for ($k = 0; $k -lt $NP; $k++) {
            if ($k -lt $bulgeN) {
                $pR[$k]  = 0.03 + $rng.NextDouble() * 0.17
                $pTh[$k] = $rng.NextDouble() * 2.0 * [Math]::PI
                $pSp[$k] = 1.5 + $rng.NextDouble() * 0.5
                $pY[$k]  = ($rng.NextDouble() - 0.5) * 0.32
            } else {
                $arm = ($k - $bulgeN) % 5
                $rr = [Math]::Pow($rng.NextDouble(), 0.72)
                $r  = 0.14 + $rr * 0.86
                $pR[$k]  = $r
                $pTh[$k] = $arm * (2.0 * [Math]::PI / 5.0) + $r * 6.2 + ($rng.NextDouble() - 0.5) * 0.38
                $pSp[$k] = 0.55 + $rng.NextDouble() * 0.35
                $pY[$k]  = ($rng.NextDouble() - 0.5) * 0.14 * (1.0 - 0.7 * $r)
            }
        }
    }
    elseif ($shape -eq "blackhole") {
        $NP = 700
        $pR = [double[]]::new($NP); $pTh = [double[]]::new($NP)
        $pSp = [double[]]::new($NP); $pY = [double[]]::new($NP)
        for ($k = 0; $k -lt $NP; $k++) {
            $pR[$k]  = 0.20 + $rng.NextDouble() * 0.80
            $pTh[$k] = $rng.NextDouble() * 2.0 * [Math]::PI
            $pSp[$k] = 0.85 + $rng.NextDouble() * 0.35
            $pY[$k]  = ($rng.NextDouble() - 0.5) * 0.07
        }
    }
    else {
        # Общая система частиц для новых особых фигур
        $NP = 900
        $qx = [double[]]::new($NP); $qy = [double[]]::new($NP); $qz = [double[]]::new($NP)
        $qa = [double[]]::new($NP); $qb = [double[]]::new($NP); $qc = [double[]]::new($NP)
        for ($k = 0; $k -lt $NP; $k++) {
            $zq  = 2.0 * $rng.NextDouble() - 1.0
            $phq = 2.0 * [Math]::PI * $rng.NextDouble()
            $sq  = [Math]::Sqrt(1.0 - $zq * $zq)
            $qx[$k] = $sq * [Math]::Cos($phq); $qy[$k] = $zq; $qz[$k] = $sq * [Math]::Sin($phq)
            $qa[$k] = $rng.NextDouble(); $qb[$k] = $rng.NextDouble(); $qc[$k] = $rng.NextDouble()
        }
    }
} else {
    switch ($shape) {
        'cube' {
            $V = [double[]](-1,-1,-1, 1,-1,-1, 1,1,-1, -1,1,-1, -1,-1,1, 1,-1,1, 1,1,1, -1,1,1)
            $E = [int[]](0,1, 1,2, 2,3, 3,0, 4,5, 5,6, 6,7, 7,4, 0,4, 1,5, 2,6, 3,7)
        }
        'tetrahedron' {
            $V = [double[]](1,1,1, 1,-1,-1, -1,1,-1, -1,-1,1)
            $E = [int[]](0,1, 0,2, 0,3, 1,2, 1,3, 2,3)
        }
        'octahedron' {
            $V = [double[]](1,0,0, -1,0,0, 0,1,0, 0,-1,0, 0,0,1, 0,0,-1)
            $E = [int[]](0,2, 0,3, 0,4, 0,5, 1,2, 1,3, 1,4, 1,5, 2,4, 2,5, 3,4, 3,5)
        }
        'icosahedron' {
            $V = [double[]](0,1,$phi, 0,-1,$phi, 0,1,-$phi, 0,-1,-$phi, 1,$phi,0, -1,$phi,0, 1,-$phi,0, -1,-$phi,0, $phi,0,1, -$phi,0,1, $phi,0,-1, -$phi,0,-1)
            $E = Get-NearEdges -P $V -maxD2 4.5
        }
        'dodecahedron' {
            $V = [double[]](-1,-1,-1, 1,-1,-1, 1,1,-1, -1,1,-1, -1,-1,1, 1,-1,1, 1,1,1, -1,1,1, 0,$ip,$phi, 0,-$ip,$phi, 0,$ip,-$phi, 0,-$ip,-$phi, $ip,$phi,0, -$ip,$phi,0, $ip,-$phi,0, -$ip,-$phi,0, $phi,0,$ip, -$phi,0,$ip, $phi,0,-$ip, -$phi,0,-$ip)
            $E = Get-NearEdges -P $V -maxD2 2.0
        }
        'pyramid' {
            $V = [double[]](-1,-1,-1, 1,-1,-1, 1,-1,1, -1,-1,1, 0,1,0)
            $E = [int[]](0,1, 1,2, 2,3, 3,0, 0,4, 1,4, 2,4, 3,4)
        }
        'star' {
            $V = [double[]](1,1,1, 1,-1,-1, -1,1,-1, -1,-1,1, -1,-1,-1, -1,1,1, 1,-1,1, 1,1,-1)
            $E = [int[]](0,1, 0,2, 0,3, 1,2, 1,3, 2,3, 4,5, 4,6, 4,7, 5,6, 5,7, 6,7)
        }
        'torus' {
            $nU = 20; $nV = 10; $RR = 1.0; $rt = 0.4
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU; $cu = [Math]::Cos($uu); $su = [Math]::Sin($uu)
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = 2.0 * [Math]::PI * $j / $nV; $cv = [Math]::Cos($vv); $sv = [Math]::Sin($vv)
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = ($RR + $rt * $cv) * $cu; $V[$q+1] = $rt * $sv; $V[$q+2] = ($RR + $rt * $cv) * $su
                }
            }
            $E = Get-GridEdges $nU $nV $true $true
        }
        'sphere' {
            $nU = 20; $nV = 10
            $V = [double[]]::new($nU * ($nV + 1) * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU; $cu = [Math]::Cos($uu); $su = [Math]::Sin($uu)
                for ($j = 0; $j -le $nV; $j++) {
                    $vv = [Math]::PI * $j / $nV; $sv = [Math]::Sin($vv); $cv = [Math]::Cos($vv)
                    $q = ($i * ($nV + 1) + $j) * 3
                    $V[$q] = $sv * $cu; $V[$q+1] = $cv; $V[$q+2] = $sv * $su
                }
            }
            $E = Get-GridEdges $nU ($nV + 1) $true $false
        }
        'helix' {
            $NN = 40; $turns = 3.0; $radius = 0.55
            $V = [double[]]::new(2 * ($NN + 1) * 3); $vi = 0
            for ($pass = 0; $pass -le 1; $pass++) {
                $off = $pass * [Math]::PI
                for ($i = 0; $i -le $NN; $i++) {
                    $t0 = $i / $NN; $ang = $t0 * $turns * 2.0 * [Math]::PI + $off; $y = ($t0 - 0.5) * 2.0
                    $V[$vi*3] = $radius * [Math]::Cos($ang); $V[$vi*3+1] = $y; $V[$vi*3+2] = $radius * [Math]::Sin($ang)
                    $vi++
                }
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add($i + 1); $el.Add($NN + 1 + $i); $el.Add($NN + 2 + $i) }
            for ($i = 0; $i -le $NN; $i += 3) { $el.Add($i); $el.Add($NN + 1 + $i) }
            $E = $el.ToArray()
        }
        'dna' {
            $NN = 44; $turns = 3.5; $radius = 0.5
            $V = [double[]]::new(2 * ($NN + 1) * 3); $vi = 0
            for ($pass = 0; $pass -le 1; $pass++) {
                $off = $pass * [Math]::PI
                for ($i = 0; $i -le $NN; $i++) {
                    $t0 = $i / $NN; $ang = $t0 * $turns * 2.0 * [Math]::PI + $off; $y = ($t0 - 0.5) * 2.2
                    $V[$vi*3] = $radius * [Math]::Cos($ang); $V[$vi*3+1] = $y; $V[$vi*3+2] = $radius * [Math]::Sin($ang)
                    $vi++
                }
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add($i + 1); $el.Add($NN + 1 + $i); $el.Add($NN + 2 + $i) }
            for ($i = 0; $i -le $NN; $i += 2) { $el.Add($i); $el.Add($NN + 1 + $i) }
            $E = $el.ToArray()
        }
        'spring' {
            $NN = 56; $turns = 5.0; $radius = 0.45
            $V = [double[]]::new(($NN + 1) * 3)
            for ($i = 0; $i -le $NN; $i++) {
                $t0 = $i / $NN; $ang = $t0 * $turns * 2.0 * [Math]::PI; $y = ($t0 - 0.5) * 2.2
                $V[$i*3] = $radius * [Math]::Cos($ang); $V[$i*3+1] = $y; $V[$i*3+2] = $radius * [Math]::Sin($ang)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add($i + 1) }
            $E = $el.ToArray()
        }
        'mobius' {
            $nU = 28; $nV = 6
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = -0.45 + 0.9 * $j / ($nV - 1.0)
                    $q = ($i * $nV + $j) * 3
                    $V[$q]   = (1.0 + $vv * [Math]::Cos($uu * 0.5)) * [Math]::Cos($uu)
                    $V[$q+1] = $vv * [Math]::Sin($uu * 0.5)
                    $V[$q+2] = (1.0 + $vv * [Math]::Cos($uu * 0.5)) * [Math]::Sin($uu)
                }
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $nU; $i++) {
                $i2 = ($i + 1) % $nU
                for ($j = 0; $j -lt $nV; $j++) {
                    $a = $i * $nV + $j
                    if ($j -lt $nV - 1) { $el.Add($a); $el.Add($a + 1) }
                    if ($i -lt $nU - 1) { $el.Add($a); $el.Add($i2 * $nV + $j) }
                    else                { $el.Add($a); $el.Add($i2 * $nV + ($nV - 1 - $j)) }
                }
            }
            $E = $el.ToArray()
        }
        'trefoil' {
            $NN = 120; $V = [double[]]::new($NN * 3)
            for ($i = 0; $i -lt $NN; $i++) {
                $t0 = 2.0 * [Math]::PI * $i / $NN
                $V[$i*3]   = [Math]::Sin($t0) + 2.0 * [Math]::Sin(2.0 * $t0)
                $V[$i*3+1] = [Math]::Cos($t0) - 2.0 * [Math]::Cos(2.0 * $t0)
                $V[$i*3+2] = -[Math]::Sin(3.0 * $t0)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add(($i + 1) % $NN) }
            $E = $el.ToArray()
        }
        'torusknot' {
            $NN = 140; $pp = 3; $qq = 4; $RR = 1.0; $rt = 0.45
            $V = [double[]]::new($NN * 3)
            for ($i = 0; $i -lt $NN; $i++) {
                $t0 = 2.0 * [Math]::PI * $i / $NN
                $V[$i*3]   = ($RR + $rt * [Math]::Cos($qq * $t0)) * [Math]::Cos($pp * $t0)
                $V[$i*3+1] = $rt * [Math]::Sin($qq * $t0)
                $V[$i*3+2] = ($RR + $rt * [Math]::Cos($qq * $t0)) * [Math]::Sin($pp * $t0)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add(($i + 1) % $NN) }
            $E = $el.ToArray()
        }
        'heart' {
            $nU = 32; $nV = 8; $thick = 0.17
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $t0 = 2.0 * [Math]::PI * $i / $nU
                $hx = [Math]::Pow([Math]::Sin($t0), 3)
                $hy = (13.0*[Math]::Cos($t0) - 5.0*[Math]::Cos(2.0*$t0) - 2.0*[Math]::Cos(3.0*$t0) - [Math]::Cos(4.0*$t0)) / 16.0
                $dx = 3.0 * [Math]::Pow([Math]::Sin($t0), 2) * [Math]::Cos($t0)
                $dy = (-13.0*[Math]::Sin($t0) + 10.0*[Math]::Sin(2.0*$t0) + 6.0*[Math]::Sin(3.0*$t0) + 4.0*[Math]::Sin(4.0*$t0)) / 16.0
                $lt = [Math]::Sqrt($dx*$dx + $dy*$dy)
                if ($lt -lt 1e-6) { $nx = 1.0; $ny = 0.0 } else { $nx = -$dy / $lt; $ny = $dx / $lt }
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = 2.0 * [Math]::PI * $j / $nV
                    $q = ($i * $nV + $j) * 3
                    $V[$q]   = $hx + $thick * [Math]::Cos($vv) * $nx
                    $V[$q+1] = $hy + $thick * [Math]::Cos($vv) * $ny
                    $V[$q+2] = $thick * [Math]::Sin($vv)
                }
            }
            $E = Get-GridEdges $nU $nV $true $true
        }
        'hyperboloid' {
            $nU = 20; $nV = 12
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU
                for ($j = 0; $j -lt $nV; $j++) {
                    $yy = ($j / ($nV - 1.0) - 0.5) * 2.4
                    $rad = [Math]::Sqrt(0.28 + 0.55 * $yy * $yy)
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $rad * [Math]::Cos($uu); $V[$q+1] = $yy; $V[$q+2] = $rad * [Math]::Sin($uu)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'klein' {
            $nU = 24; $nV = 10; $RR = 2.0
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 4.0 * [Math]::PI * $i / $nU          # u в [0, 4pi): поверхность замкнута
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = 2.0 * [Math]::PI * $j / $nV
                    $ff = $RR + [Math]::Cos($uu * 0.5) * [Math]::Sin($vv) - [Math]::Sin($uu * 0.5) * [Math]::Sin(2.0 * $vv)
                    $q = ($i * $nV + $j) * 3
                    $V[$q]   = $ff * [Math]::Cos($uu)
                    $V[$q+1] = $ff * [Math]::Sin($uu)
                    $V[$q+2] = [Math]::Sin($uu * 0.5) * [Math]::Sin($vv) + [Math]::Cos($uu * 0.5) * [Math]::Sin(2.0 * $vv)
                }
            }
            $E = Get-GridEdges $nU $nV $true $true
        }
        'seashell' {
            $nU = 40; $nV = 9
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $qq = $i / ($nU - 1.0); $t0 = 4.5 * [Math]::PI * $qq
                $gg = 0.25 + 0.75 * $qq; $tube = 0.42 * $gg
                $cx0 = $gg * [Math]::Cos($t0); $cy0 = $gg * [Math]::Sin($t0); $cz0 = ($qq - 0.5) * 2.0
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = 2.0 * [Math]::PI * $j / $nV
                    $q = ($i * $nV + $j) * 3
                    $V[$q]   = $cx0 + $tube * [Math]::Cos($vv) * [Math]::Cos($t0)
                    $V[$q+1] = $cy0 + $tube * [Math]::Cos($vv) * [Math]::Sin($t0)
                    $V[$q+2] = $cz0 + $tube * [Math]::Sin($vv)
                }
            }
            $E = Get-GridEdges $nU $nV $false $true
        }
        'twisted' {
            $nU = 4; $nV = 28; $size = 0.72
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                for ($j = 0; $j -lt $nV; $j++) {
                    $y = ($j / ($nV - 1.0) - 0.5) * 2.2
                    $twist = $j * 0.34
                    $sh = 1.0 - 0.25 * [Math]::Abs($j / ($nV - 1.0) - 0.5) * 2.0
                    $ang = $i * [Math]::PI * 0.5 + $twist
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $size * $sh * [Math]::Cos($ang); $V[$q+1] = $y; $V[$q+2] = $size * $sh * [Math]::Sin($ang)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'supershape' {
            $nU = 28; $nV = 14
            $m1 = 7.0; $n1a = 0.5; $n2a = 1.0; $n3a = 1.0
            $m2 = 7.0; $n1b = 0.5; $n2b = 1.0; $n3b = 1.0
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $th = 2.0 * [Math]::PI * $i / $nU - [Math]::PI
                $a1 = [Math]::Pow([Math]::Abs([Math]::Cos($m1 * $th / 4.0)), $n2a)
                $b1 = [Math]::Pow([Math]::Abs([Math]::Sin($m1 * $th / 4.0)), $n3a)
                $s1 = $a1 + $b1; if ($s1 -lt 1e-9) { $s1 = 1e-9 }
                $r1 = [Math]::Pow($s1, -1.0 / $n1a)
                for ($j = 0; $j -lt $nV; $j++) {
                    $ph = [Math]::PI * $j / ($nV - 1.0) - [Math]::PI * 0.5
                    $a2 = [Math]::Pow([Math]::Abs([Math]::Cos($m2 * $ph / 4.0)), $n2b)
                    $b2 = [Math]::Pow([Math]::Abs([Math]::Sin($m2 * $ph / 4.0)), $n3b)
                    $s2 = $a2 + $b2; if ($s2 -lt 1e-9) { $s2 = 1e-9 }
                    $r2 = [Math]::Pow($s2, -1.0 / $n1b)
                    $q = ($i * $nV + $j) * 3
                    $V[$q]   = $r1 * [Math]::Cos($th) * $r2 * [Math]::Cos($ph)
                    $V[$q+1] = $r2 * [Math]::Sin($ph)
                    $V[$q+2] = $r1 * [Math]::Sin($th) * $r2 * [Math]::Cos($ph)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'spikeball' {
            $nU = 24; $nV = 12
            $V = [double[]]::new($nU * ($nV + 1) * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU; $cu = [Math]::Cos($uu); $su = [Math]::Sin($uu)
                for ($j = 0; $j -le $nV; $j++) {
                    $vv = [Math]::PI * $j / $nV; $sv = [Math]::Sin($vv); $cv = [Math]::Cos($vv)
                    $spike = [Math]::Abs([Math]::Sin(4.0 * $uu)) * [Math]::Abs([Math]::Sin(4.0 * $vv))
                    $rad = 1.0 + 0.45 * $spike
                    $q = ($i * ($nV + 1) + $j) * 3
                    $V[$q] = $rad * $sv * $cu; $V[$q+1] = $rad * $cv; $V[$q+2] = $rad * $sv * $su
                }
            }
            $E = Get-GridEdges $nU ($nV + 1) $true $false
        }
        'wavetorus' {
            $nU = 32; $nV = 10; $RR = 1.0; $tr = 0.35
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU; $cu = [Math]::Cos($uu); $su = [Math]::Sin($uu)
                $wave = 0.22 * [Math]::Sin(5.0 * $uu)
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = 2.0 * [Math]::PI * $j / $nV; $cv = [Math]::Cos($vv); $sv = [Math]::Sin($vv)
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = ($RR + $tr * $cv) * $cu; $V[$q+1] = $wave + $tr * $sv; $V[$q+2] = ($RR + $tr * $cv) * $su
                }
            }
            $E = Get-GridEdges $nU $nV $true $true
        }
        'spiralcone' {
            $nU = 8; $nV = 40
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = $j / ($nV - 1.0); $y = ($vv - 0.5) * 2.2
                    $radius = 1.0 - 0.85 * $vv; $twist = $vv * 6.0 * [Math]::PI
                    $uu = 2.0 * [Math]::PI * $i / $nU + $twist
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $radius * [Math]::Cos($uu); $V[$q+1] = $y; $V[$q+2] = $radius * [Math]::Sin($uu)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'flower' {
            $nU = 32; $nV = 12; $petals = 6
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU
                $petalMod = 0.5 + 0.5 * [Math]::Sin($petals * $uu)
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = $j / ($nV - 1.0)
                    $r = 0.1 + 0.9 * $petalMod * [Math]::Sin($vv * [Math]::PI * 0.75)
                    $z = 0.45 * [Math]::Cos($vv * [Math]::PI * 0.9) - 0.15
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $r * [Math]::Cos($uu); $V[$q+1] = $z; $V[$q+2] = $r * [Math]::Sin($uu)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'tesseract' {
            $V4 = [double[]]::new(16 * 4); $vi = 0
            for ($a = -1; $a -le 1; $a += 2) { for ($b = -1; $b -le 1; $b += 2) { for ($c = -1; $c -le 1; $c += 2) { for ($d = -1; $d -le 1; $d += 2) {
                $V4[$vi*4] = $a; $V4[$vi*4+1] = $b; $V4[$vi*4+2] = $c; $V4[$vi*4+3] = $d; $vi++
            } } } }
            $angleXW = 0.65; $angleYZ = 0.45
            $cosXW = [Math]::Cos($angleXW); $sinXW = [Math]::Sin($angleXW)
            $cosYZ = [Math]::Cos($angleYZ); $sinYZ = [Math]::Sin($angleYZ)
            $V = [double[]]::new(16 * 3)
            for ($i = 0; $i -lt 16; $i++) {
                $x = $V4[$i*4]; $y = $V4[$i*4+1]; $z = $V4[$i*4+2]; $zw = $V4[$i*4+3]
                $nx = $x * $cosXW - $zw * $sinXW
                $nw = $x * $sinXW + $zw * $cosXW
                $ny = $y * $cosYZ - $z * $sinYZ
                $nz = $y * $sinYZ + $z * $cosYZ
                $k = 2.0 / (2.5 - $nw)
                $V[$i*3] = $nx * $k; $V[$i*3+1] = $ny * $k; $V[$i*3+2] = $nz * $k
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt 16; $i++) {
                for ($b = 0; $b -lt 4; $b++) {
                    $j = $i -bxor (1 -shl $b)
                    if ($j -gt $i) { $el.Add($i); $el.Add($j) }
                }
            }
            $E = $el.ToArray()
        }
        'figure8' {
            $NN = 160; $V = [double[]]::new($NN * 3)
            for ($i = 0; $i -lt $NN; $i++) {
                $t = 2.0 * [Math]::PI * $i / $NN
                $V[$i*3]   = (2.0 + [Math]::Cos(2.0 * $t)) * [Math]::Cos(3.0 * $t)
                $V[$i*3+1] = (2.0 + [Math]::Cos(2.0 * $t)) * [Math]::Sin(3.0 * $t)
                $V[$i*3+2] = [Math]::Sin(4.0 * $t)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add(($i + 1) % $NN) }
            $E = $el.ToArray()
        }
        'rose' {
            $NN = 180; $kpar = 5.0; $V = [double[]]::new($NN * 3)
            for ($i = 0; $i -lt $NN; $i++) {
                $t = 2.0 * [Math]::PI * $i / $NN
                $rr2 = [Math]::Cos($kpar * $t)
                $V[$i*3]   = $rr2 * [Math]::Cos($t) * 2.0
                $V[$i*3+1] = $rr2 * [Math]::Sin($t) * 2.0
                $V[$i*3+2] = [Math]::Sin($kpar * $t) * 0.7
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add(($i + 1) % $NN) }
            $E = $el.ToArray()
        }
        'spiro' {
            $NN = 240; $R1 = 1.0; $R2 = 0.35; $dd = 0.7; $V = [double[]]::new($NN * 3)
            $ratio = ($R1 - $R2) / $R2
            for ($i = 0; $i -lt $NN; $i++) {
                $t = 2.0 * [Math]::PI * $i / $NN
                $V[$i*3]   = ($R1 - $R2) * [Math]::Cos($t) + $dd * [Math]::Cos($ratio * $t)
                $V[$i*3+1] = ($R1 - $R2) * [Math]::Sin($t) - $dd * [Math]::Sin($ratio * $t)
                $V[$i*3+2] = 0.35 * [Math]::Sin(3.0 * $t)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add(($i + 1) % $NN) }
            $E = $el.ToArray()
        }
        'vortex' {
            $nU = 24; $nV = 22
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                for ($j = 0; $j -lt $nV; $j++) {
                    $tq = $j / ($nV - 1.0)
                    $radius = 0.08 + $tq * 0.92
                    $height = (1.0 - $tq) * 2.0 - 1.0
                    $twist = $tq * 7.0 * [Math]::PI
                    $uu = 2.0 * [Math]::PI * $i / $nU + $twist
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $radius * [Math]::Cos($uu); $V[$q+1] = $height; $V[$q+2] = $radius * [Math]::Sin($uu)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'phi' {
            $NN = 500
            $V = [double[]]::new($NN * 3)
            $bgold = [Math]::Pow($phi, 2.0 / [Math]::PI)
            for ($i = 0; $i -lt $NN; $i++) {
                $t = $i / ($NN - 1.0)
                $theta = $t * 2.5 * [Math]::PI
                $r = [Math]::Pow($bgold, $theta) * 0.15
                $V[$i*3]   = $r * [Math]::Cos($theta)
                $V[$i*3+1] = ($t - 0.5) * 1.5
                $V[$i*3+2] = $r * [Math]::Sin($theta)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN - 1; $i++) { $el.Add($i); $el.Add($i + 1) }
            $E = $el.ToArray()
        }
        'menger' {
            $mvl = [System.Collections.Generic.List[double]]::new()
            $mel = [System.Collections.Generic.List[int]]::new()
            $offs = @(-1,-1,-1, -1,-1,0, -1,-1,1, -1,0,-1, -1,0,1, -1,1,-1, -1,1,0, -1,1,1,
                       0,-1,-1, 0,-1,1, 0,1,-1, 0,1,1,
                       1,-1,-1, 1,-1,0, 1,-1,1, 1,0,-1, 1,0,1, 1,1,-1, 1,1,0, 1,1,1)
            $cubeV = @(-1,-1,-1, 1,-1,-1, 1,1,-1, -1,1,-1, -1,-1,1, 1,-1,1, 1,1,1, -1,1,1)
            $cubeE = @(0,1, 1,2, 2,3, 3,0, 4,5, 5,6, 6,7, 7,4, 0,4, 1,5, 2,6, 3,7)
            for ($k = 0; $k -lt 20; $k++) {
                $ox = $offs[$k*3]; $oy = $offs[$k*3+1]; $oz = $offs[$k*3+2]
                $base = [int]($mvl.Count / 3)
                for ($vq = 0; $vq -lt 8; $vq++) {
                    $mvl.Add($cubeV[$vq*3] * 0.5 + $ox); $mvl.Add($cubeV[$vq*3+1] * 0.5 + $oy); $mvl.Add($cubeV[$vq*3+2] * 0.5 + $oz)
                }
                for ($eq = 0; $eq -lt 12; $eq++) { $mel.Add($base + $cubeE[$eq*2]); $mel.Add($base + $cubeE[$eq*2+1]) }
            }
            $V = $mvl.ToArray(); $E = $mel.ToArray()
        }
        'catenoid' {
            $nU = 20; $nV = 12; $cc = 0.5
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = ($j / ($nV - 1.0) - 0.5) * 2.0
                    $rad = $cc * [Math]::Cosh($vv / $cc)
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $rad * [Math]::Cos($uu); $V[$q+1] = $vv; $V[$q+2] = $rad * [Math]::Sin($uu)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'helicoid' {
            $nU = 12; $nV = 40; $RH = 1.0; $ch = 0.4
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $rr3 = $i / ($nU - 1.0) * $RH
                for ($j = 0; $j -lt $nV; $j++) {
                    $vv = 2.0 * [Math]::PI * $j / $nV * 2.5
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $rr3 * [Math]::Cos($vv); $V[$q+1] = $ch * $vv / (2.0 * [Math]::PI); $V[$q+2] = $rr3 * [Math]::Sin($vv)
                }
            }
            $E = Get-GridEdges $nU $nV $false $false
        }
        'diamond' {
            $nU = 10; $nRings = 5
            $ringY = @(0.4, 0.2, 0.0, -0.25, -0.45)
            $ringR = @(0.18, 0.55, 0.75, 0.5, 0.15)
            $nVt = $nU * $nRings + 1
            $V = [double[]]::new($nVt * 3); $vi = 0
            for ($r = 0; $r -lt $nRings; $r++) {
                for ($i = 0; $i -lt $nU; $i++) {
                    $ang = 2.0 * [Math]::PI * $i / $nU
                    $V[$vi*3] = $ringR[$r] * [Math]::Cos($ang); $V[$vi*3+1] = $ringY[$r]; $V[$vi*3+2] = $ringR[$r] * [Math]::Sin($ang)
                    $vi++
                }
            }
            $V[$vi*3] = 0.0; $V[$vi*3+1] = -0.7; $V[$vi*3+2] = 0.0
            $bottomIdx = $vi
            $el = [System.Collections.Generic.List[int]]::new()
            for ($r = 0; $r -lt $nRings; $r++) {
                for ($i = 0; $i -lt $nU; $i++) {
                    $a = $r * $nU + $i
                    $el.Add($a); $el.Add($r * $nU + (($i + 1) % $nU))
                    if ($r -lt $nRings - 1) { $el.Add($a); $el.Add(($r + 1) * $nU + $i) }
                }
            }
            for ($i = 0; $i -lt $nU; $i++) { $el.Add(($nRings - 1) * $nU + $i); $el.Add($bottomIdx) }
            $E = $el.ToArray()
        }
        'lissajous' {
            $NN = 400; $V = [double[]]::new($NN * 3)
            for ($i = 0; $i -lt $NN; $i++) {
                $t = 2.0 * [Math]::PI * $i / $NN
                $V[$i*3]   = [Math]::Sin(3.0 * $t)
                $V[$i*3+1] = [Math]::Sin(4.0 * $t + 0.5)
                $V[$i*3+2] = [Math]::Sin(5.0 * $t + 1.0)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) { $el.Add($i); $el.Add(($i + 1) % $NN) }
            $E = $el.ToArray()
        }
        'lorenz' {
            $NN = 1400; $dt = 0.004; $sigma = 10.0; $rho = 28.0; $beta = 8.0 / 3.0
            $x = 0.1; $y = 0.0; $z = 20.0
            for ($w = 0; $w -lt 300; $w++) { $dx = $sigma*($y-$x); $dy = $x*($rho-$z)-$y; $dz = $x*$y-$beta*$z; $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt }
            $V = [double[]]::new($NN * 3); $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) {
                $dx = $sigma*($y-$x); $dy = $x*($rho-$z)-$y; $dz = $x*$y-$beta*$z; $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt
                $V[$i*3] = $x; $V[$i*3+1] = $y; $V[$i*3+2] = $z
                if ($i -gt 0) { $el.Add($i - 1); $el.Add($i) }
            }
            $E = $el.ToArray()
        }
        'rossler' {
            $NN = 1400; $dt = 0.012; $a = 0.2; $b = 0.2; $c = 5.7
            $x = 0.1; $y = 0.0; $z = 0.0
            for ($w = 0; $w -lt 300; $w++) { $dx = -$y-$z; $dy = $x+$a*$y; $dz = $b+$z*($x-$c); $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt }
            $V = [double[]]::new($NN * 3); $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) {
                $dx = -$y-$z; $dy = $x+$a*$y; $dz = $b+$z*($x-$c); $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt
                $V[$i*3] = $x; $V[$i*3+1] = $y; $V[$i*3+2] = $z
                if ($i -gt 0) { $el.Add($i - 1); $el.Add($i) }
            }
            $E = $el.ToArray()
        }
        'aizawa' {
            $NN = 1400; $dt = 0.008
            $a = 0.95; $b = 0.7; $c = 0.6; $d = 3.5; $ee = 0.25; $ff = 0.1
            $x = 0.1; $y = 0.0; $z = 0.0
            for ($w = 0; $w -lt 300; $w++) {
                $dx = ($z-$b)*$x - $d*$y; $dy = $d*$x + ($z-$b)*$y
                $dz = $c + $a*$z - $z*$z*$z/3.0 - ($x*$x+$y*$y)*(1.0+$ee*$z) + $ff*$z*$x*$x*$x
                $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt
                if ([Math]::Abs($x) -gt 50 -or [Math]::Abs($y) -gt 50 -or [Math]::Abs($z) -gt 50) { $x = 0.1; $y = 0.0; $z = 0.0 }
            }
            $V = [double[]]::new($NN * 3); $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) {
                $dx = ($z-$b)*$x - $d*$y; $dy = $d*$x + ($z-$b)*$y
                $dz = $c + $a*$z - $z*$z*$z/3.0 - ($x*$x+$y*$y)*(1.0+$ee*$z) + $ff*$z*$x*$x*$x
                $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt
                if ([Math]::Abs($x) -gt 50 -or [Math]::Abs($y) -gt 50 -or [Math]::Abs($z) -gt 50) { $x = 0.1; $y = 0.0; $z = 0.0 }
                $V[$i*3] = $x; $V[$i*3+1] = $y; $V[$i*3+2] = $z
                if ($i -gt 0) { $el.Add($i - 1); $el.Add($i) }
            }
            $E = $el.ToArray()
        }
        'thomas' {
            $NN = 1400; $dt = 0.04; $b = 0.19
            $x = 0.1; $y = 0.0; $z = 0.0
            for ($w = 0; $w -lt 300; $w++) { $dx = [Math]::Sin($y)-$b*$x; $dy = [Math]::Sin($z)-$b*$y; $dz = [Math]::Sin($x)-$b*$z; $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt }
            $V = [double[]]::new($NN * 3); $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) {
                $dx = [Math]::Sin($y)-$b*$x; $dy = [Math]::Sin($z)-$b*$y; $dz = [Math]::Sin($x)-$b*$z; $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt
                $V[$i*3] = $x; $V[$i*3+1] = $y; $V[$i*3+2] = $z
                if ($i -gt 0) { $el.Add($i - 1); $el.Add($i) }
            }
            $E = $el.ToArray()
        }
        'halvorsen' {
            $NN = 1400; $dt = 0.006; $a = 1.4
            $x = -1.48; $y = -1.51; $z = 2.04
            for ($w = 0; $w -lt 300; $w++) { $dx = -$a*$x - 4.0*$y - 4.0*$z - $y*$y; $dy = -$a*$y - 4.0*$z - 4.0*$x - $z*$z; $dz = -$a*$z - 4.0*$x - 4.0*$y - $x*$x; $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt }
            $V = [double[]]::new($NN * 3); $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $NN; $i++) {
                $dx = -$a*$x - 4.0*$y - 4.0*$z - $y*$y; $dy = -$a*$y - 4.0*$z - 4.0*$x - $z*$z; $dz = -$a*$z - 4.0*$x - 4.0*$y - $x*$x; $x += $dx*$dt; $y += $dy*$dt; $z += $dz*$dt
                $V[$i*3] = $x; $V[$i*3+1] = $y; $V[$i*3+2] = $z
                if ($i -gt 0) { $el.Add($i - 1); $el.Add($i) }
            }
            $E = $el.ToArray()
        }
        'tree' {
            $script:treeV = [System.Collections.Generic.List[double]]::new()
            $script:treeE = [System.Collections.Generic.List[int]]::new()
            $script:treeV.Add(0.0); $script:treeV.Add(-1.0); $script:treeV.Add(0.0)
            Add-Branch 0 0.0 -1.0 0.0 0.0 0.0 0.55 5
            $V = $script:treeV.ToArray()
            $E = $script:treeE.ToArray()
        }
        # ================= НОВЫЕ ПРОВОЛОЧНЫЕ =================
        'cuboctahedron' {
            $V = [double[]](1,1,0, 1,-1,0, -1,1,0, -1,-1,0, 1,0,1, 1,0,-1, -1,0,1, -1,0,-1, 0,1,1, 0,1,-1, 0,-1,1, 0,-1,-1)
            $E = Get-NearEdges -P $V -maxD2 2.0
        }
        'hexprism' {
            $vl = [System.Collections.Generic.List[double]]::new()
            for ($k = 0; $k -lt 6; $k++) { $an = $k * [Math]::PI / 3.0; $vl.Add([Math]::Cos($an)); $vl.Add(0.9); $vl.Add([Math]::Sin($an)) }
            for ($k = 0; $k -lt 6; $k++) { $an = $k * [Math]::PI / 3.0; $vl.Add([Math]::Cos($an)); $vl.Add(-0.9); $vl.Add([Math]::Sin($an)) }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($k = 0; $k -lt 6; $k++) {
                $n1 = ($k + 1) % 6; $n2 = ($k + 2) % 6
                $el.Add($k);     $el.Add($n1)            # верхнее кольцо
                $el.Add(6 + $k); $el.Add(6 + $n1)        # нижнее кольцо
                $el.Add($k);     $el.Add(6 + $k)         # вертикали
                $el.Add($k);     $el.Add($n2)            # звезда сверху
                $el.Add(6 + $k); $el.Add(6 + $n2)        # звезда снизу
            }
            $V = $vl.ToArray(); $E = $el.ToArray()
        }
        'enneper' {
            $nU = 18; $nV = 18
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $pu = -1.3 + 2.6 * $i / ($nU - 1.0)
                for ($j = 0; $j -lt $nV; $j++) {
                    $pv = -1.3 + 2.6 * $j / ($nV - 1.0)
                    $q = ($i * $nV + $j) * 3
                    $V[$q]   = $pu - $pu*$pu*$pu / 3.0 + $pu * $pv * $pv
                    $V[$q+1] = $pv - $pv*$pv*$pv / 3.0 + $pv * $pu * $pu
                    $V[$q+2] = $pu * $pu - $pv * $pv
                }
            }
            $E = Get-GridEdges $nU $nV $false $false
        }
        'saddle' {
            $nU = 16; $nV = 16
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $sx0 = -1.0 + 2.0 * $i / ($nU - 1.0)
                for ($j = 0; $j -lt $nV; $j++) {
                    $sz0 = -1.0 + 2.0 * $j / ($nV - 1.0)
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $sx0; $V[$q+1] = ($sx0 * $sx0 - $sz0 * $sz0) * 0.9; $V[$q+2] = $sz0
                }
            }
            $E = Get-GridEdges $nU $nV $false $false
        }
        'vase' {
            $nU = 24; $nV = 16
            $V = [double[]]::new($nU * $nV * 3)
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU
                for ($j = 0; $j -lt $nV; $j++) {
                    $tq = $j / ($nV - 1.0)
                    $rv = 0.3 + 0.55 * [Math]::Exp(-[Math]::Pow(($tq - 0.4) / 0.25, 2)) + 0.12 * [Math]::Exp(-[Math]::Pow(($tq - 1.0) / 0.1, 2)) - 0.15 * [Math]::Exp(-[Math]::Pow(($tq - 0.8) / 0.08, 2))
                    $q = ($i * $nV + $j) * 3
                    $V[$q] = $rv * [Math]::Cos($uu); $V[$q+1] = -1.0 + 2.0 * $tq; $V[$q+2] = $rv * [Math]::Sin($uu)
                }
            }
            $E = Get-GridEdges $nU $nV $true $false
        }
        'atom' {
            $vl = [System.Collections.Generic.List[double]]::new()
            $el = [System.Collections.Generic.List[int]]::new()
            for ($o = 0; $o -lt 3; $o++) {
                $th = $o * [Math]::PI / 3.0
                $st = [int]($vl.Count / 3)
                for ($k = 0; $k -lt 40; $k++) {
                    $tq = 2.0 * [Math]::PI * $k / 40.0
                    $vl.Add([Math]::Cos($tq)); $vl.Add(0.42 * [Math]::Sin($tq) * [Math]::Cos($th)); $vl.Add(0.42 * [Math]::Sin($tq) * [Math]::Sin($th))
                    $el.Add($st + $k); $el.Add($st + (($k + 1) % 40))
                }
            }
            $nu0 = [int]($vl.Count / 3)
            for ($k = 0; $k -lt 12; $k++) {
                $tq = 2.0 * [Math]::PI * $k / 12.0
                $c1 = 0.13 * [Math]::Cos($tq); $s1 = 0.13 * [Math]::Sin($tq)
                $vl.Add($c1); $vl.Add($s1); $vl.Add(0.0)
                $vl.Add(0.0); $vl.Add($c1); $vl.Add($s1)
                $vl.Add($s1); $vl.Add(0.0); $vl.Add($c1)
            }
            for ($k = 0; $k -lt 12; $k++) {
                for ($c = 0; $c -lt 3; $c++) { $el.Add($nu0 + $k * 3 + $c); $el.Add($nu0 + (($k + 1) % 12) * 3 + $c) }
            }
            $V = $vl.ToArray(); $E = $el.ToArray()
        }
        'saturn' {
            $vl = [System.Collections.Generic.List[double]]::new()
            $el = [System.Collections.Generic.List[int]]::new()
            $nU = 16; $nV = 10
            for ($i = 0; $i -lt $nU; $i++) {
                $uu = 2.0 * [Math]::PI * $i / $nU
                for ($j = 0; $j -le $nV; $j++) {
                    $vv = [Math]::PI * $j / $nV
                    $vl.Add(0.9 * [Math]::Sin($vv) * [Math]::Cos($uu)); $vl.Add(0.9 * [Math]::Cos($vv)); $vl.Add(0.9 * [Math]::Sin($vv) * [Math]::Sin($uu))
                }
            }
            foreach ($x in (Get-GridEdges $nU ($nV + 1) $true $false)) { $el.Add($x) }
            foreach ($rg in @(1.4, 1.6, 1.85)) {
                $st = [int]($vl.Count / 3)
                for ($k = 0; $k -lt 48; $k++) {
                    $tq = 2.0 * [Math]::PI * $k / 48.0
                    $vl.Add($rg * [Math]::Cos($tq)); $vl.Add(0.3 * $rg * [Math]::Sin($tq)); $vl.Add($rg * [Math]::Sin($tq))
                    $el.Add($st + $k); $el.Add($st + (($k + 1) % 48))
                }
            }
            $V = $vl.ToArray(); $E = $el.ToArray()
        }
        'astroid' {
            $nA = 160; $V = [double[]]::new($nA * 3)
            for ($i = 0; $i -lt $nA; $i++) {
                $tq = 2.0 * [Math]::PI * $i / $nA
                $V[$i*3]   = [Math]::Pow([Math]::Cos($tq), 3)
                $V[$i*3+1] = [Math]::Pow([Math]::Sin($tq), 3)
                $V[$i*3+2] = 0.55 * [Math]::Cos(3.0 * $tq)
            }
            $el = [System.Collections.Generic.List[int]]::new()
            for ($i = 0; $i -lt $nA; $i++) { $el.Add($i); $el.Add(($i + 1) % $nA) }
            $E = $el.ToArray()
        }
        'chain' {
            $vl = [System.Collections.Generic.List[double]]::new()
            $el = [System.Collections.Generic.List[int]]::new()
            $nR = 36
            for ($k = 0; $k -lt 5; $k++) {
                $cy0 = ($k - 2) * 0.75
                $st = [int]($vl.Count / 3)
                for ($j = 0; $j -lt $nR; $j++) {
                    $tq = 2.0 * [Math]::PI * $j / $nR
                    $ct = 0.5 * [Math]::Cos($tq); $stq = 0.5 * [Math]::Sin($tq)
                    if ($k % 2 -eq 0) { $vl.Add($ct); $vl.Add($cy0 + $stq); $vl.Add(0.0) }
                    else              { $vl.Add(0.0); $vl.Add($cy0 + $stq); $vl.Add($ct) }
                    $el.Add($st + $j); $el.Add($st + (($j + 1) % $nR))
                }
            }
            $V = $vl.ToArray(); $E = $el.ToArray()
        }
        'gear' {
            $vl = [System.Collections.Generic.List[double]]::new()
            $el = [System.Collections.Generic.List[int]]::new()
            $nG = 48
            for ($k = 0; $k -lt $nG; $k++) {
                $tq = 2.0 * [Math]::PI * $k / $nG
                $rv = if ([Math]::Sin(12.0 * $tq) -gt 0) { 1.0 } else { 0.8 }
                $vl.Add($rv * [Math]::Cos($tq)); $vl.Add($rv * [Math]::Sin($tq)); $vl.Add(0.18)
            }
            for ($k = 0; $k -lt $nG; $k++) {
                $tq = 2.0 * [Math]::PI * $k / $nG
                $rv = if ([Math]::Sin(12.0 * $tq) -gt 0) { 1.0 } else { 0.8 }
                $vl.Add($rv * [Math]::Cos($tq)); $vl.Add($rv * [Math]::Sin($tq)); $vl.Add(-0.18)
            }
            for ($k = 0; $k -lt 6; $k++) { $tq = 2.0 * [Math]::PI * $k / 6.0; $vl.Add(0.3 * [Math]::Cos($tq)); $vl.Add(0.3 * [Math]::Sin($tq)); $vl.Add(0.18) }
            for ($k = 0; $k -lt 6; $k++) { $tq = 2.0 * [Math]::PI * $k / 6.0; $vl.Add(0.3 * [Math]::Cos($tq)); $vl.Add(0.3 * [Math]::Sin($tq)); $vl.Add(-0.18) }
            $hf = 2 * $nG; $hb = 2 * $nG + 6; $sp = [int]($nG / 6)
            for ($k = 0; $k -lt $nG; $k++) {
                $el.Add($k); $el.Add(($k + 1) % $nG)
                $el.Add($nG + $k); $el.Add($nG + (($k + 1) % $nG))
                $el.Add($k); $el.Add($nG + $k)
            }
            for ($k = 0; $k -lt 6; $k++) {
                $el.Add($hf + $k); $el.Add($hf + (($k + 1) % 6))
                $el.Add($hb + $k); $el.Add($hb + (($k + 1) % 6))
                $el.Add($hf + $k); $el.Add($hb + $k)
                $el.Add($hf + $k); $el.Add($k * $sp)
                $el.Add($hb + $k); $el.Add($nG + $k * $sp)
            }
            $V = $vl.ToArray(); $E = $el.ToArray()
        }
        default {
            Write-Host "Unknown shape: $shape" -ForegroundColor Red
            Write-Host "Check the shape name at the top of cube.ps1" -ForegroundColor Yellow
            Read-Host "Press Enter to exit"; exit 1
        }
    }

    $nEdges = [int]($E.Length / 2)
    $nVerts = [int]($V.Length / 3)
    for ($i = 0; $i -lt $V.Length; $i++) {
        if ([double]::IsNaN($V[$i]) -or [double]::IsInfinity($V[$i])) { $V[$i] = 0.0 }
    }
    $minX = 1e9; $maxX = -1e9; $minY = 1e9; $maxY = -1e9; $minZ = 1e9; $maxZ = -1e9
    for ($i = 0; $i -lt $nVerts; $i++) {
        $x = $V[$i*3]; $y = $V[$i*3+1]; $z = $V[$i*3+2]
        if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
        if ($z -lt $minZ) { $minZ = $z }; if ($z -gt $maxZ) { $maxZ = $z }
    }
    $offX = ($minX + $maxX) * 0.5; $offY = ($minY + $maxY) * 0.5; $offZ = ($minZ + $maxZ) * 0.5
    $maxR = 0.0
    for ($i = 0; $i -lt $nVerts; $i++) {
        $V[$i*3] -= $offX; $V[$i*3+1] -= $offY; $V[$i*3+2] -= $offZ
        $rr4 = [Math]::Sqrt($V[$i*3]*$V[$i*3] + $V[$i*3+1]*$V[$i*3+1] + $V[$i*3+2]*$V[$i*3+2])
        if ($rr4 -gt $maxR) { $maxR = $rr4 }
    }
    if ($maxR -lt 1e-9) { $maxR = 1.0 }
    for ($i = 0; $i -lt $V.Length; $i++) { $V[$i] = $V[$i] / $maxR }

    if ($debug) {
        Write-Host "DEBUG: shape=$shape, nVerts=$nVerts, E.Length=$($E.Length), nEdges=$nEdges" -ForegroundColor Cyan
        Start-Sleep -Milliseconds 1500
    }
    if ($nEdges -lt 1) {
        Write-Host "ERROR: shape '$shape' has 0 edges (nVerts=$nVerts, E.Length=$($E.Length))." -ForegroundColor Red
        Read-Host "Press Enter to exit"; exit 1
    }
}

[Console]::CursorVisible = $false
[Console]::Clear()
$ax = 0.0; $ay = 0.0
$currentZoom = $zoom; $currentSpeed = $speed; $currentFps = $fps
$running = $true; $paused = $false; $rotDir = 1
$sw = [System.Diagnostics.Stopwatch]::StartNew()
$lastTime = $sw.Elapsed.TotalSeconds
$bhAngle = 0.0
$animT = 0.0; $spinY = 0.0
$tiltC = [Math]::Cos(0.38); $tiltS = [Math]::Sin(0.38)
$pal = ".:-=+*#@"

try {
    while ($running) {
        $frameStart = $sw.Elapsed.TotalMilliseconds
        $now = $sw.Elapsed.TotalSeconds
        $dt = $now - $lastTime; $lastTime = $now
        if ($dt -gt 0.25) { $dt = 0.25 }
        if ($paused) { $dt = 0.0 }

        $reservedRows = if ($showStatus) { 2 } else { 1 }
        $w = [Math]::Max(20, [Console]::WindowWidth  - 1)
        $h = [Math]::Max(10, [Console]::WindowHeight - $reservedRows)
        $cx = $w / 2.0; $cy = $h / 2.0
        $scale = [Math]::Min($w / 4.9, $h / 2.45) * $currentZoom

        $grid = [char[]](' ' * ($h * $w))
        $zbuf = [double[]]::new($h * $w)
        for ($zi = 0; $zi -lt $zbuf.Length; $zi++) { $zbuf[$zi] = -1e9 }

        if ($isParticles) {
            $bhAngle += 0.35 * $currentSpeed * $dt * $rotDir

            if ($shape -eq "blackhole" -or $shape -eq "galaxy") {
                # ---------- старые особые: чёрная дыра и галактика ----------
                $cosTilt = 0.52; $sinTilt = 0.85
                for ($k = 0; $k -lt $NP; $k++) {
                    $r = $pR[$k]; $th = $pTh[$k]; $yOff = $pY[$k]
                    if ($shape -eq "galaxy") {
                        $omega = 0.75 * $currentSpeed / (0.22 + $r) * $rotDir
                        $th += $omega * $dt; $pTh[$k] = $th
                        $gx = $r * [Math]::Cos($th); $gz = $r * [Math]::Sin($th)
                        $gy = $yOff + 0.03 * [Math]::Sin($th * 4.0 + $r * 8.0)
                        $ry = $gy * $cosTilt - $gz * $sinTilt
                        $rz = $gy * $sinTilt + $gz * $cosTilt
                        $sx = [int]($cx + $gx * $scale); $sy = [int]($cy + $ry * $scale)
                        if ($sx -ge 0 -and $sx -lt $w -and $sy -ge 0 -and $sy -lt $h) {
                            $idx = $sy * $w + $sx
                            if ($rz -ge $zbuf[$idx]) {
                                $zbuf[$idx] = $rz
                                if ($r -lt 0.16) { $ch = if (($k % 2) -eq 0) { [char]'1' } else { [char]'0' } }
                                elseif ($r -lt 0.5) { $ch = if (($k % 3) -eq 0) { [char]'0' } else { [char]'o' } }
                                elseif ($r -lt 0.75) { $ch = if (($k % 3) -eq 0) { [char]'1' } else { [char]'o' } }
                                else { $ch = if (($k % 4) -eq 0) { [char]'1' } else { [char]'.' } }
                                $grid[$idx] = $ch
                            }
                        }
                    } else {
                        $omega = (1.8 * $currentSpeed) / (0.18 + $r * $r) * $rotDir
                        $th += $omega * $dt
                        $r -= (0.12 * $currentSpeed * $dt) * $pSp[$k]
                        if ($r -lt 0.16) {
                            $r  = 0.92 + $rng.NextDouble() * 0.08
                            $th = $rng.NextDouble() * 2.0 * [Math]::PI
                            $pSp[$k] = 0.85 + $rng.NextDouble() * 0.35
                        }
                        $pR[$k] = $r; $pTh[$k] = $th
                        $spiral = $th + 1.7 * ($r + 0.08)
                        $px = $r * [Math]::Cos($spiral); $py = $r * [Math]::Sin($spiral) * $cosTilt
                        $pz = $r * [Math]::Sin($spiral) * 0.15 + $yOff
                        $sx = [int]($cx + $px * $scale * 1.15); $sy = [int]($cy + $py * $scale * 1.15)
                        $depth = $pz + $r
                        if ($sx -ge 0 -and $sx -lt $w -and $sy -ge 0 -and $sy -lt $h) {
                            $idx = $sy * $w + $sx
                            if ($depth -ge $zbuf[$idx]) {
                                $zbuf[$idx] = $depth
                                if ($r -lt 0.22) { $ch = [char]' ' }
                                elseif ($r -lt 0.36) { $ch = if (($k % 2) -eq 0) { [char]'0' } else { [char]'1' } }
                                elseif ($r -lt 0.55) { $ch = if ((($sx + $sy + $k) % 3) -eq 0) { [char]'1' } else { [char]'0' } }
                                elseif ($r -lt 0.8) { $ch = if (($k % 3) -eq 0) { [char]'1' } else { [char]'o' } }
                                else { $ch = if (($k % 5) -lt 2) { [char]'.' } else { [char]'o' } }
                                $grid[$idx] = $ch
                            }
                        }
                    }
                }
                if ($shape -eq "blackhole") {
                    $hr = 0.17 * $scale * 1.15
                    for ($a = 0; $a -lt 80; $a++) {
                        $ang = $a * 2.0 * [Math]::PI / 80.0 + $bhAngle * 2.0
                        $hx = [int]($cx + $hr * [Math]::Cos($ang))
                        $hy = [int]($cy + $hr * [Math]::Sin($ang) * $cosTilt)
                        if ($hx -ge 0 -and $hx -lt $w -and $hy -ge 0 -and $hy -lt $h) {
                            $idx = $hy * $w + $hx
                            if (($a % 3) -eq 0) { $grid[$idx] = [char]'1' } else { $grid[$idx] = [char]'0' }
                        }
                    }
                }
            } else {
                # ---------- новые особые фигуры (общая система частиц) ----------
                $animT += $dt * $currentSpeed * $rotDir
                $spinY += 0.5 * $currentSpeed * $dt * $rotDir
                $spC = [Math]::Cos($spinY); $spS = [Math]::Sin($spinY)

                for ($k = 0; $k -lt $NP; $k++) {
                    $ra = $qa[$k]; $rb = $qb[$k]; $rc = $qc[$k]
                    $dxk = $qx[$k]; $dyk = $qy[$k]; $dzk = $qz[$k]
                    $gx = 0.0; $gy = 0.0; $gz = 0.0; $it = 0.5

                    switch ($shape) {
                        'supernova' {
                            $ph = $animT / 3.0 + $ra; $ph -= [Math]::Floor($ph)
                            $rad = 0.04 + 1.0 * [Math]::Pow($ph, 0.6)
                            $gx = $dxk * $rad; $gy = $dyk * $rad; $gz = $dzk * $rad
                            $it = (1.0 - $ph) * (0.5 + 0.5 * $rb)
                            if ($ph -lt 0.06) { $it = 1.0 }
                        }
                        'fountain' {
                            $life = 2.2
                            $tau = $animT * 0.9 + $ra * $life; $tau -= [Math]::Floor($tau / $life) * $life
                            if ($rb -lt 0.22) {
                                $ang = $rc * 6.2832
                                $gx = [Math]::Cos($ang) * 0.75; $gz = [Math]::Sin($ang) * 0.75; $gy = -0.9
                                $it = 0.35 + 0.3 * [Math]::Sin($animT * 4.0 + $ra * 20.0)
                            } else {
                                $vy = 2.0 + 0.6 * $rc
                                $sprd = 0.3 * $tau * (0.5 + 0.5 * $rb)
                                $gx = $dxk * $sprd; $gz = $dzk * $sprd
                                $gy = -0.9 + $vy * $tau * (1.0 - $tau / $life)
                                $it = 0.4 + 0.6 * (1.0 - $tau / $life)
                            }
                        }
                        'aurora' {
                            $ang = $ra * 6.2832
                            $gy = (2.0 * $rb - 1.0) * 0.95
                            $rad = 0.85 + 0.15 * [Math]::Sin(3.0 * $ang + $animT * 0.9)
                            $gx = [Math]::Cos($ang) * $rad; $gz = [Math]::Sin($ang) * $rad
                            $wv = [Math]::Sin(2.5 * $ang + $animT * 1.3 + 4.0 * $gy)
                            $it = 0.2 + 0.8 * ($wv * 0.5 + 0.5)
                        }
                        'nebula' {
                            $rad = [Math]::Min(1.1, 0.35 * [Math]::Sqrt(-2.0 * [Math]::Log($ra + 0.0001)))
                            $jit = 0.05 + 0.04 * $rc
                            $gx = $dxk * $rad + $jit * [Math]::Sin($animT * 1.1 + $rb * 20.0)
                            $gy = $dyk * $rad * 0.6 + $jit * [Math]::Cos($animT * 0.9 + $rc * 15.0)
                            $gz = $dzk * $rad + $jit * [Math]::Sin($animT * 1.3 + $ra * 12.0)
                            $it = 0.15 + 0.85 * [Math]::Max(0.0, 1.0 - $rad)
                        }
                        'comet' {
                            $tk = $animT * 0.9 - $ra * 1.4
                            $gx = 0.95 * [Math]::Cos($tk) + $dxk * 0.1 * $ra
                            $gy = 0.4 * [Math]::Sin(2.0 * $tk) + $dyk * 0.1 * $ra
                            $gz = 0.6 * [Math]::Sin($tk) + $dzk * 0.1 * $ra
                            $it = 0.1 + 0.9 * [Math]::Pow(1.0 - $ra, 2.0)
                        }
                        'tornado' {
                            $hh = $animT * 0.35 + $ra; $hh -= [Math]::Floor($hh)
                            $rad = 0.06 + 0.95 * [Math]::Pow($hh, 1.4)
                            $ang = $rc * 6.2832 + $animT * (2.0 / (0.4 + $hh))
                            $gx = [Math]::Cos($ang) * $rad; $gz = [Math]::Sin($ang) * $rad
                            $gy = -0.95 + 1.9 * $hh
                            $it = 0.3 + 0.7 * $hh
                        }
                        'wormhole' {
                            $ss = $ra + $animT * 0.08; $ss -= [Math]::Floor($ss)
                            $zz = 2.0 * $ss - 1.0
                            $rad = 0.22 + 0.75 * $zz * $zz
                            $ang = $rb * 6.2832 + $animT * (0.8 / (0.3 + $rad))
                            $gx = [Math]::Cos($ang) * $rad; $gz = [Math]::Sin($ang) * $rad; $gy = $zz
                            $it = 0.35 + 0.65 * $zz * $zz
                        }
                        'pulsar' {
                            if ($rc -lt 0.14) {
                                $gx = $dxk * 0.14; $gy = $dyk * 0.14; $gz = $dzk * 0.14
                                $it = 0.9 + 0.1 * [Math]::Sin($animT * 9.0 + $ra * 30.0)
                            } else {
                                $al = $animT * 1.6
                                $sg = if ($ra -lt 0.5) { 1.0 } else { -1.0 }
                                $dist = 1.4 * $rb
                                $lat1 = $dyk * 0.08 * $dist
                                $lat2 = $dxk * 0.08 * $dist
                                $gx = $sg * [Math]::Sin($al) * $dist + [Math]::Cos($al) * $lat1
                                $gy = $sg * [Math]::Cos($al) * $dist - [Math]::Sin($al) * $lat1
                                $gz = $lat2
                                $it = (1.0 - 0.5 * $rb) * (0.7 + 0.3 * [Math]::Sin($animT * 20.0 + $ra * 30.0))
                            }
                        }
                        'snowfall' {
                            $fl = $ra + $animT * (0.05 + 0.07 * $rb); $fl -= [Math]::Floor($fl)
                            $gy = 1.0 - 2.0 * $fl
                            $ang = $rc * 6.2832 + 0.25 * [Math]::Sin($animT * 0.7 + $ra * 9.0)
                            $rad = 0.97 * [Math]::Sqrt($rb)
                            $gx = [Math]::Cos($ang) * $rad; $gz = [Math]::Sin($ang) * $rad
                            $it = 0.45 + 0.55 * $rb
                        }
                        'plasma' {
                            $wv = 0.07 * [Math]::Sin(3.0 * $animT + 6.0 * $dxk + 4.0 * $dzk) + 0.05 * [Math]::Sin(5.0 * $animT + 8.0 * $dyk)
                            $rad = 0.85 + 0.12 * $rb + $wv
                            $gx = $dxk * $rad; $gy = $dyk * $rad; $gz = $dzk * $rad
                            $it = 0.45 + 0.3 * [Math]::Sin(4.0 * $animT + 10.0 * $ra) + 0.25 * $rb
                        }
                    }

                    # наклон (ось X), затем вращение вокруг Y
                    $y1 = $gy * $tiltC - $gz * $tiltS
                    $z1 = $gy * $tiltS + $gz * $tiltC
                    $x2 = $gx * $spC + $z1 * $spS
                    $z2 = -$gx * $spS + $z1 * $spC

                    $sx = [int]($cx + $x2 * $scale * 1.8)
                    $sy = [int]($cy + $y1 * $scale * 0.9)
                    if ($sx -ge 0 -and $sx -lt $w -and $sy -ge 0 -and $sy -lt $h) {
                        $idx = $sy * $w + $sx
                        if ($z2 -ge $zbuf[$idx]) {
                            $zbuf[$idx] = $z2
                            $lv = [Math]::Max(0.0, [Math]::Min(1.0, $it))
                            $grid[$idx] = $pal[[int]($lv * ($pal.Length - 1))]
                        }
                    }
                }
            }
        } else {
            $ax += 1.25 * $currentSpeed * $dt * $rotDir
            $ay += 1.75 * $currentSpeed * $dt * $rotDir
            $cosx = [Math]::Cos($ax); $sinx = [Math]::Sin($ax)
            $cosy = [Math]::Cos($ay); $siny = [Math]::Sin($ay)

            $proj = [int[]]::new($nVerts * 2)
            $zv   = [double[]]::new($nVerts)
            for ($i = 0; $i -lt $nVerts; $i++) {
                $px = $V[$i*3]; $py = $V[$i*3+1]; $pz = $V[$i*3+2]
                $ny = $py * $cosx - $pz * $sinx; $nz = $py * $sinx + $pz * $cosx
                $py = $ny; $pz = $nz
                $nx = $px * $cosy + $pz * $siny; $nz = -$px * $siny + $pz * $cosy
                $px = $nx; $pz = $nz
                $d = $pz + 4.5; if ($d -lt 0.2) { $d = 0.2 }
                $invD = 1.0 / $d
                $tpx = $px * $scale * $invD * 4.0
                $tpy = $py * $scale * $invD * 2.0
                if ([double]::IsNaN($tpx) -or [double]::IsInfinity($tpx)) { $tpx = 0.0 }
                if ([double]::IsNaN($tpy) -or [double]::IsInfinity($tpy)) { $tpy = 0.0 }
                $proj[$i*2]     = [int]($cx + $tpx)
                $proj[$i*2 + 1] = [int]($cy + $tpy)
                $zv[$i] = $invD
            }

            for ($ei = 0; $ei -lt $nEdges; $ei++) {
                $a = $E[$ei*2]; $b = $E[$ei*2 + 1]
                $x0 = $proj[$a*2]; $y0 = $proj[$a*2 + 1]
                $x1 = $proj[$b*2]; $y1 = $proj[$b*2 + 1]
                $dx = [Math]::Abs($x1 - $x0); $dy = [Math]::Abs($y1 - $y0)
                $sx = if ($x0 -lt $x1) { 1 } else { -1 }
                $sy = if ($y0 -lt $y1) { 1 } else { -1 }
                $err = $dx - $dy
                $steps = [Math]::Max($dx, $dy); if ($steps -lt 1) { $steps = 1 }
                $stepIdx = 0; $z0 = $zv[$a]; $z1 = $zv[$b]; $dzStep = ($z1 - $z0) / $steps
                while ($true) {
                    if ($x0 -ge 0 -and $x0 -lt $w -and $y0 -ge 0 -and $y0 -lt $h) {
                        $idx = $y0 * $w + $x0
                        $inv = $z0 + $dzStep * $stepIdx
                        if ((-not $depthCull) -or ($inv -ge $zbuf[$idx])) {
                            $zbuf[$idx] = $inv
                            if ((($x0 * 7 + $y0 * 13) % 5) -lt 3) { $grid[$idx] = [char]'0' }
                            else { $grid[$idx] = [char]'1' }
                        }
                    }
                    if ($x0 -eq $x1 -and $y0 -eq $y1) { break }
                    $e2 = 2 * $err
                    if ($e2 -gt -$dy) { $err -= $dy; $x0 += $sx }
                    if ($e2 -lt $dx)  { $err += $dx; $y0 += $sy }
                    $stepIdx++
                }
            }
        }

        $sb = New-Object System.Text.StringBuilder ($h * ($w + 2))
        for ($y = 0; $y -lt $h; $y++) {
            $rowStart = $y * $w
            for ($x = 0; $x -lt $w; $x++) { [void]$sb.Append($grid[$rowStart + $x]) }
            if ($y -lt $h - 1) { [void]$sb.Append([Environment]::NewLine) }
        }

        if ($showStatus) {
            $extra = if ($isParticles) { "particles=$NP" } else { "edges=$nEdges" }
            $dirStr = if ($rotDir -eq 1) { "+" } else { "-" }
            $pStr = if ($paused) { " [PAUSED]" } else { "" }
            $status = "Shape: $shape | $extra | Dir: $dirStr$pStr | FPS: $currentFps | Speed: $([Math]::Round($currentSpeed,2)) | Zoom: $([Math]::Round($currentZoom,2)) | R=rev Space=pause D=depth ESC=exit"
            if ($status.Length -lt $w) { $status = $status.PadRight($w) }
            if ($status.Length -gt $w) { $status = $status.Substring(0, $w) }
            [void]$sb.Append([Environment]::NewLine); [void]$sb.Append($status)
        }

        [Console]::SetCursorPosition(0, 0)
        [Console]::Out.Write($sb.ToString())

        while ([Console]::KeyAvailable) {
            $key = [Console]::ReadKey($true)
            switch ($key.Key.ToString()) {
                'UpArrow'    { $currentFps = [Math]::Min(120, $currentFps + 5) }
                'DownArrow'  { $currentFps = [Math]::Max(1,   $currentFps - 5) }
                'Add'        { $currentFps = [Math]::Min(120, $currentFps + 5) }
                'Subtract'   { $currentFps = [Math]::Max(1,   $currentFps - 5) }
                'RightArrow' { $currentSpeed = [Math]::Min(5.0, $currentSpeed * 1.15) }
                'LeftArrow'  { $currentSpeed = [Math]::Max(0.1, $currentSpeed / 1.15) }
                'Z'          { $currentZoom  = [Math]::Max(0.15, $currentZoom * 0.9) }
                'X'          { $currentZoom  = [Math]::Min(1.8,  $currentZoom * 1.1) }
                'D'          { $depthCull = -not $depthCull }
                'R'          { $rotDir = -$rotDir }
                'Spacebar'   { $paused = -not $paused }
                'Escape'     { $running = $false }
            }
        }
        if (-not $running) { break }

        $targetMs  = 1000.0 / $currentFps
        $elapsedMs = $sw.Elapsed.TotalMilliseconds - $frameStart
        $remain    = $targetMs - $elapsedMs
        if ($remain -gt 0) {
            $sleepMs = [int]($remain - 15)
            if ($sleepMs -gt 0) { Start-Sleep -Milliseconds $sleepMs }
            while (($sw.Elapsed.TotalMilliseconds - $frameStart) -lt $targetMs) {
                [System.Threading.Thread]::SpinWait(500)
            }
        }
    }
}
catch {
    Write-Host ""
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
}
finally {
    [Console]::CursorVisible = $true
    [Console]::Clear()
}