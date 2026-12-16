const referenceGroups = {"Math":[["Arithmetic","Working with numbers",[["Mean","μ=Σxᵢ/n"],["Weighted mean","μ=Σwᵢxᵢ/Σwᵢ"],["Geometric mean","G=(Πxᵢ)^(1/n)"],["Harmonic mean","H=n/Σ(1/xᵢ)"],["Percent change","p=100(b−a)/a"]]],
["Arithmetic","Rates and finance",[["Simple interest","I=Prt"],["Compound balance","A=P(1+r/n)^(nt)"],["Continuous balance","A=Pe^(rt)"],["Present value","PV=FV/(1+r)^n"],["Effective annual rate","i=(1+r/n)^n−1"]]],
["Algebra","Factoring polynomials",[["Difference of squares","a²−b²=(a+b)(a−b)"],["Square of sum","(a+b)²=a²+2ab+b²"],["Square of difference","(a−b)²=a²−2ab+b²"],["Sum of cubes","a³+b³=(a+b)(a²−ab+b²)"],["Difference of cubes","a³−b³=(a−b)(a²+ab+b²)"]]],
["Algebra","Quadratic roots for a≠0",[["Quadratic formula","x=(−b±√(b²−4ac))/(2a)"],["Root sum","r+s=−b/a"],["Root product","rs=c/a"],["Vertex ordinate","yᵥ=c−b²/(4a)"],["Factored form","f(x)=a(x−r)(x−s)"]]],
["Algebra","Positive bases",[["Power product","aˣaʸ=a^(x+y)"],["Power quotient","aˣ/aʸ=a^(x−y)"],["Nested power","(aˣ)ʸ=a^(xy)"],["Power of a product","(ab)ˣ=aˣbˣ"],["Negative exponent","a^(−x)=1/aˣ"]]],
["Logarithms","Positive arguments and valid bases",[["Log product","ln(ab)=ln a+ln b"],["Log quotient","ln(a/b)=ln a−ln b"],["Log power","ln(aˣ)=x ln a"],["Change of base","log_b x=ln x/ln b"],["Inverse logarithm","exp(ln x)=x"]]],
["Sequences","Progressions indexed from one",[["Arithmetic term","aₙ=a₁+(n−1)d"],["Arithmetic sum","Sₙ=n(a₁+aₙ)/2"],["Geometric term","aₙ=a₁r^(n−1)"],["Geometric sum for r≠1","Sₙ=a₁(1−rⁿ)/(1−r)"],["Infinite sum for |r| below one","S∞=a₁/(1−r)"]]],
["Sequences","Sums from 1 to n",[["Integer sum","Σk=n(n+1)/2"],["Square sum","Σk²=n(n+1)(2n+1)/6"],["Cube sum","Σk³=n²(n+1)²/4"],["Odd sum","Σ(2k−1)=n²"],["Telescoping sum","Σ1/[k(k+1)]=n/(n+1)"]]],
["Geometry","Plane figures",[["Rectangle area","A=lw"],["Rectangle perimeter","P=2(l+w)"],["Triangle area","A=bh/2"],["Trapezoid area","A=(a+b)h/2"],["Rhombus area","A=d₁d₂/2"]]],
["Geometry","Circles with angles in radians",[["Circumference","C=2πr"],["Disk area","A=πr²"],["Arc length","s=rθ"],["Sector area","A=r²θ/2"],["Chord length","c=2r sin(θ/2)"]]],
["Geometry","Triangle measures",[["Semiperimeter","s=(a+b+c)/2"],["Heron area","A=√[s(s−a)(s−b)(s−c)]"],["Inradius","r=A/s"],["Circumradius","R=abc/(4A)"],["Median","mₐ=√(2b²+2c²−a²)/2"]]],
["Geometry","Solids",[["Sphere volume","V=4πr³/3"],["Sphere surface","S=4πr²"],["Cylinder volume","V=πr²h"],["Cone volume","V=πr²h/3"],["Torus volume","V=2π²Rr²"]]],
["Geometry","Regular polygons with n sides",[["Interior angle","α=π(n−2)/n"],["Exterior angle","β=2π/n"],["Diagonals","D=n(n−3)/2"],["Polygon area","A=ns²/[4 tan(π/n)]"],["Apothem","a=s/[2 tan(π/n)]"]]],
["Analytic geometry","Lines and distances",[["Slope","m=(y₂−y₁)/(x₂−x₁)"],["Point slope","y−y₀=m(x−x₀)"],["Midpoint","M=(P+Q)/2"],["Plane distance","d=√[(Δx)²+(Δy)²]"],["Point to line","d=|Ax+By+C|/√(A²+B²)"]]],
["Analytic geometry","Standard conics",[["Circle","(x−h)²+(y−k)²=r²"],["Ellipse","x²/a²+y²/b²=1"],["Hyperbola","x²/a²−y²/b²=1"],["Parabola","y²=4px"],["Ellipse focal offset","c²=a²−b²"]]],
["Trigonometry","Triangle relations",[["Sine law","a/sin A=b/sin B"],["Cosine law","c²=a²+b²−2ab cos C"],["Sine area","A=ab sin C/2"],["Triangle angle sum","A+B+C=π"],["Tangent ratio","tan x=sin x/cos x"]]],
["Trigonometry","Angle addition",[["Sine sum","sin(a+b)=sin a cos b+cos a sin b"],["Cosine sum","cos(a+b)=cos a cos b−sin a sin b"],["Tangent sum","tan(a+b)=(tan a+tan b)/(1−tan a tan b)"],["Sine difference","sin(a−b)=sin a cos b−cos a sin b"],["Cosine difference","cos(a−b)=cos a cos b+sin a sin b"]]],
["Trigonometry","Multiple angles",[["Double sine","sin 2x=2 sin x cos x"],["Double cosine","cos 2x=2cos²x−1"],["Double tangent","tan 2x=2 tan x/(1−tan²x)"],["Triple sine","sin 3x=3sin x−4sin³x"],["Triple cosine","cos 3x=4cos³x−3cos x"]]],
["Hyperbolic functions","Exponential definitions",[["Hyperbolic sine","sinh x=(eˣ−e⁻ˣ)/2"],["Hyperbolic cosine","cosh x=(eˣ+e⁻ˣ)/2"],["Hyperbolic tangent","tanh x=sinh x/cosh x"],["Hyperbolic identity","cosh²x−sinh²x=1"],["Inverse hyperbolic sine","asinh x=ln(x+√(x²+1))"]]],
["Complex numbers","Complex plane",[["Euler formula","e^(iθ)=cos θ+i sin θ"],["Modulus","|a+ib|=√(a²+b²)"],["Conjugate product","z z̄=|z|²"],["De Moivre","zⁿ=rⁿe^(inθ)"],["Roots of unity","zₖ=e^(2πik/n)"]]],
["Calculus","Differentiation rules",[["Constant derivative","Dc=0"],["Power derivative","Dxⁿ=nx^(n−1)"],["Product rule","D(uv)=u′v+uv′"],["Quotient rule","D(u/v)=(u′v−uv′)/v²"],["Chain rule","Df(g(x))=f′(g(x))g′(x)"]]],
["Calculus","Elementary derivatives",[["Sine derivative","D sin x=cos x"],["Cosine derivative","D cos x=−sin x"],["Tangent derivative","D tan x=sec²x"],["Exponential derivative","D eˣ=eˣ"],["Log derivative","D ln x=1/x"]]],
["Calculus","Inverse and hyperbolic derivatives",[["Arcsine derivative","D asin x=1/√(1−x²)"],["Arctangent derivative","D atan x=1/(1+x²)"],["Sinh derivative","D sinh x=cosh x"],["Cosh derivative","D cosh x=sinh x"],["Tanh derivative","D tanh x=sech²x"]]],
["Integration","Antiderivatives with constant C",[["Power integral for n≠−1","∫xⁿdx=x^(n+1)/(n+1)+C"],["Reciprocal integral","∫dx/x=ln|x|+C"],["Exponential integral","∫eˣdx=eˣ+C"],["Sine integral","∫sin x dx=−cos x+C"],["Cosine integral","∫cos x dx=sin x+C"]]],
["Integration","Definite integrals",[["Integration by parts","∫u dv=uv−∫v du"],["Average value","f_avg=∫ₐᵇf dx/(b−a)"],["Disk method","V=π∫ₐᵇf²dx"],["Graph arc length","L=∫ₐᵇ√(1+f′²)dx"],["Gaussian integral","∫ℝ e^(−x²)dx=√π"]]],
["Series","Maclaurin expansions starting at zero",[["Exponential series","eˣ=Σxⁿ/n!"],["Sine series","sin x=Σ(−1)ⁿx^(2n+1)/(2n+1)!"],["Cosine series","cos x=Σ(−1)ⁿx^(2n)/(2n)!"],["Log series for |x| below one","ln(1+x)=Σ(−1)ⁿx^(n+1)/(n+1)"],["Arctangent series for |x| below one","atan x=Σ(−1)ⁿx^(2n+1)/(2n+1)"]]],
["Vector calculus","Smooth fields",[["Gradient","∇f=(fₓ,fᵧ,f_z)"],["Divergence","∇·F=∂ₓFₓ+∂ᵧFᵧ+∂zFz"],["Laplacian","Δf=∇·∇f"],["Curl of gradient","∇×∇f=0"],["Divergence of curl","∇·(∇×F)=0"]]],
["Vectors","Euclidean vectors",[["Dot product","a·b=‖a‖‖b‖cos θ"],["Cross magnitude","‖a×b‖=‖a‖‖b‖sin θ"],["Projection","projᵦa=(a·b)b/(b·b)"],["Unit vector","û=u/‖u‖"],["Triple product","a×(b×c)=b(a·c)−c(a·b)"]]],
["Linear algebra","Square matrices",[["Two by two determinant","det A=ad−bc"],["Trace","tr A=ΣAᵢᵢ"],["Determinant product","det(AB)=det A det B"],["Characteristic equation","det(A−λI)=0"],["Inverse product","(AB)⁻¹=B⁻¹A⁻¹"]]],
["Linear algebra","Matrix operations",[["Transpose product","(AB)ᵀ=BᵀAᵀ"],["Matrix product","(AB)ᵢⱼ=ΣₖAᵢₖBₖⱼ"],["Rank nullity","rank A+nullity A=n columns"],["Singular value decomposition","A=UΣV*"],["Least squares normal equations","AᵀAx=Aᵀb"]]],
["Probability","Event rules with nonzero denominators",[["Complement","P(Aᶜ)=1−P(A)"],["Union","P(A∪B)=P(A)+P(B)−P(A∩B)"],["Conditional probability","P(A∣B)=P(A∩B)/P(B)"],["Independence","P(A∩B)=P(A)P(B)"],["Total probability for a partition","P(A)=ΣP(A∣Bᵢ)P(Bᵢ)"]]],
["Probability","Discrete distributions",[["Bernoulli mass","P(X=k)=pᵏ(1−p)^(1−k), k=0,1"],["Binomial mass","P(X=k)=C(n,k)pᵏ(1−p)^(n−k)"],["Poisson mass","P(X=k)=e^(−λ)λᵏ/k!"],["Geometric first success","P(X=k)=p(1−p)^(k−1)"],["Uniform die","P(X=k)=1/n, k=1…n"]]],
["Statistics","Moments",[["Discrete expectation","E[X]=Σxᵢpᵢ"],["Variance","Var X=E[X²]−E[X]²"],["Standard deviation","σ=√Var X"],["Covariance","Cov(X,Y)=E[XY]−E[X]E[Y]"],["Correlation","ρ=Cov(X,Y)/(σₓσᵧ)"]]],
["Statistics","Sample estimates",[["Sample variance","s²=Σ(xᵢ−x̄)²/(n−1)"],["Standard error for independent samples","SE=s/√n"],["Standard score","z=(x−μ)/σ"],["Regression slope","b=Σ(x−x̄)(y−ȳ)/Σ(x−x̄)²"],["Regression intercept","a=ȳ−bx̄"]]],
["Combinatorics","Counting selections",[["Factorial recurrence","n!=n(n−1)!"],["Permutations","P(n,k)=n!/(n−k)!"],["Combinations","C(n,k)=n!/[k!(n−k)!]"],["Pascal recurrence","C(n,k)=C(n−1,k−1)+C(n−1,k)"],["Catalan numbers","Cₙ=C(2n,n)/(n+1)"]]],
["Number theory","Positive integers",[["Euclidean algorithm","gcd(a,b)=gcd(b,a mod b)"],["GCD and LCM","gcd(a,b)lcm(a,b)=ab"],["Bézout coefficients","ax+by=gcd(a,b)"],["Totient","φ(n)=nΠ_{p prime dividing n}(1−1/p)"],["Euler theorem for coprime bases","a^φ(n)≡1 mod n"]]],
["Set theory","Finite sets",[["Cardinality of union","|A∪B|=|A|+|B|−|A∩B|"],["Cartesian product","|A×B|=|A||B|"],["Power set","|P(A)|=2^|A|"],["Difference","A∖B=A∩Bᶜ"],["Symmetric difference","A△B=(A∪B)∖(A∩B)"]]],
["Graph theory","Finite undirected graphs",[["Handshake lemma","Σdeg v=2E"],["Complete graph edges","E=n(n−1)/2"],["Tree edges","E=V−1"],["Complete bipartite edges","E=mn"],["Cycle rank","β=E−V+components"]]],
["Differential equations","Common solution families",[["Constant acceleration ODE","y″=a ⇒ y=ax²/2+bx+c"],["Oscillator ODE","y″+ω²y=0 ⇒ y=A cos ωx+B sin ωx"],["Integrating factor for y′+py=q","μ=e^(∫p dx)"],["Separable ODE y′=fg","∫dy/g(y)=∫f(x)dx+C"],["Wronskian","W=uv′−u′v"]]],
["Numerical analysis","Iterative methods",[["Newton iteration","xₙ₊₁=xₙ−f(xₙ)/f′(xₙ)"],["Secant iteration","c=b−f(b)(b−a)/(f(b)−f(a))"],["Bisection midpoint","m=(a+b)/2"],["Forward Euler","yₙ₊₁=yₙ+h f(tₙ,yₙ)"],["Central difference","f′(x)≈[f(x+h)−f(x−h)]/(2h)"]]],
["Numerical analysis","Approximating integrals over a to b with midpoint m",[["Midpoint rule","I≈(b−a)f(m)"],["Trapezoid rule","I≈(b−a)[f(a)+f(b)]/2"],["Simpson rule","I≈(b−a)[f(a)+4f(m)+f(b)]/6"],["Two point Gauss on ±1","I≈f(−1/√3)+f(1/√3)"],["Monte Carlo uniform estimate","I≈(b−a)Σf(Xᵢ)/n"]]],
["Transforms","Integral transforms",[["Laplace transform","F(s)=∫₀∞e^(−st)f(t)dt"],["Laplace derivative","L{f′}=sF−f(0)"],["Laplace constant","L{1}=1/s"],["Laplace sine","L{sin at}=a/(s²+a²)"],["Fourier transform","F(ω)=∫ℝf(t)e^(−iωt)dt"]]],
["Special functions","Positive real arguments",[["Gamma integral","Γ(x)=∫₀∞t^(x−1)e^(−t)dt"],["Gamma recurrence","Γ(x+1)=xΓ(x)"],["Half gamma","Γ(1/2)=√π"],["Beta function","B(x,y)=Γ(x)Γ(y)/Γ(x+y)"],["Error function","erf x=(2/√π)∫₀ˣe^(−t²)dt"]]],
["Optimization","Objective functions",[["Stationary point","∇f=0"],["Lagrange condition","∇f=λ∇g"],["Newton optimization step","Δx=−H⁻¹∇f"],["Mean square error","MSE=Σ(y−ŷ)²/n"],["Absolute loss","MAE=Σ|y−ŷ|/n"]]],
["Coordinate systems","Coordinate changes",[["Polar x","x=r cos θ"],["Polar y","y=r sin θ"],["Polar area","dA=r dr dθ"],["Cylindrical volume","dV=r dr dθ dz"],["Spherical volume","dV=r²sin θ dr dθ dφ"]]],
["Abstract algebra","Finite groups",[["Lagrange order","|G|=|H|[G:H]"],["Orbit stabilizer","|G·x|=|G|/|Gₓ|"],["Homomorphism","φ(ab)=φ(a)φ(b)"],["Inverse order","(ab)⁻¹=b⁻¹a⁻¹"],["Kernel size","|ker φ|=|G|/|im φ|"]]],
["Logic","Boolean identities",[["Double negation","¬¬P≡P"],["Implication","P⇒Q≡¬P∨Q"],["Contrapositive","(P⇒Q)≡(¬Q⇒¬P)"],["Absorption","P∨(P∧Q)≡P"],["Exclusive or","P⊕Q≡(P∨Q)∧¬(P∧Q)"]]]],"Physics":[["Kinematics","Motion along a line",[["Average velocity","v̄=Δx/Δt"],["Instantaneous velocity","v=dx/dt"],["Instantaneous acceleration","a=dv/dt"],["Jerk","j=da/dt"],["Displacement from velocity","Δx=∫v dt"]]],
["Kinematics","Constant acceleration",[["Velocity after time","v=u+at"],["Position after time","x=x₀+ut+at²/2"],["Velocity and distance","v²=u²+2aΔx"],["Mean velocity","v̄=(u+v)/2"],["Free fall from rest","t=√(2h/g)"]]],
["Circular motion","Uniform circular motion",[["Angular frequency","ω=2πf"],["Period","T=1/f"],["Tangential speed","v=ωr"],["Centripetal acceleration","aᵣ=v²/r"],["Centripetal force","Fᵣ=mv²/r"]]],
["Momentum","Classical systems",[["Momentum","p=mv"],["Impulse","J=∫F dt=Δp"],["Center of mass","R=Σmᵢrᵢ/Σmᵢ"],["Center velocity","V=P/M"],["Perfectly inelastic collision","v=(m₁u₁+m₂u₂)/(m₁+m₂)"]]],
["Work and energy","Mechanical energy",[["Work","W=∫F·dr"],["Kinetic energy","K=mv²/2"],["Uniform gravity potential","U=mgh"],["Spring energy","U=kx²/2"],["Mechanical power","P=F·v"]]],
["Statics","Contact forces",[["Static friction limit","f_max=μₛN"],["Sliding friction","fₖ=μₖN"],["Incline normal without other forces","N=mg cos θ"],["Downslope weight","F=mg sin θ"],["Torque equilibrium","Στ=0"]]],
["Rotation","Rigid body about fixed axis",[["Torque","τ=r×F"],["Rotational dynamics","τ=Iα"],["Angular momentum about axis","L=Iω"],["Rotational energy","K=Iω²/2"],["Rotational power","P=τω"]]],
["Rotation","Moments of inertia about symmetry axes",[["Point mass inertia","I=mr²"],["Solid disk inertia","I=MR²/2"],["Solid sphere inertia","I=2MR²/5"],["Thin rod perpendicular through center","I=ML²/12"],["Parallel axis theorem","I=I_cm+Md²"]]],
["Gravitation","Spherical mass exterior",[["Gravitational field magnitude","g=GM/r²"],["Gravitational potential","Φ=−GM/r"],["Potential energy","U=−GMm/r"],["Escape speed","vₑ=√(2GM/r)"],["Gravitational flux","∮g·dA=−4πGM_enc"]]],
["Elasticity","Small deformations",[["Normal stress","σ=F⊥/A"],["Normal strain","ε=ΔL/L"],["Bulk modulus","B=−V dP/dV"],["Shear modulus","G=τ/γ"],["Poisson ratio","ν=−ε_trans/ε_axial"]]],
["Fluid mechanics","Static liquids",[["Mass density","ρ=m/V"],["Pressure","P=F⊥/A"],["Hydrostatic pressure","P=P₀+ρgh"],["Buoyancy","Fᵦ=ρgV_displaced"],["Ideal hydraulic lift","F₂/F₁=A₂/A₁"]]],
["Fluid mechanics","Steady flow",[["Volume flow","Q=Av̄"],["Mass flow","ṁ=ρAv̄"],["Reynolds number","Re=ρvL/η"],["Laminar pipe flow","Q=πR⁴ΔP/(8ηL)"],["Stokes drag magnitude","F=6πηrv"]]],
["Fluid mechanics","Interfaces and flow",[["Surface tension","γ=F/L"],["Drop pressure jump","ΔP=2γ/R"],["Soap bubble pressure jump","ΔP=4γ/R"],["Capillary rise","h=2γ cos θ/(ρgr)"],["Torricelli outflow","v=√(2gh)"]]],
["Oscillations","Ideal mass on a spring",[["Restoring force","F=−kx"],["Spring frequency","ω=√(k/m)"],["Harmonic position","x=A cos(ωt+φ)"],["Harmonic acceleration","a=−ω²x"],["Maximum speed","v_max=ωA"]]],
["Oscillations","Linear viscous damping with β=b/(2m)",[["Damped oscillator","mx″+bx′+kx=0"],["Damped frequency","ω_d=√(ω₀²−β²)"],["Underdamped envelope","A=A₀e^(−βt)"],["Critical damping","b_c=2√(km)"],["Oscillator quality factor","Q=mω₀/b"]]],
["Waves & optics","Linear waves",[["Wave equation","∂²y/∂t²=v²∂²y/∂x²"],["String wave speed","v=√(T/μ)"],["Fixed string harmonics","fₙ=nv/(2L)"],["One closed end","fₙ=(2n−1)v/(4L)"],["Beat frequency","fᵦ=|f₁−f₂|"]]],
["Acoustics","Sound propagation",[["Gas sound speed","c=√(γP/ρ)"],["Intensity","I=P/A"],["Spherical intensity","I=P/(4πr²)"],["Sound intensity level","β=10 log₁₀(I/I₀) dB"],["Mach number","Ma=v/c"]]],
["Thermal physics","Temperature and expansion",[["Absolute temperature","T_K=T_C+273.15"],["Fahrenheit scale","T_F=1.8T_C+32"],["Linear expansion","ΔL=αL₀ΔT"],["Volume expansion","ΔV=βV₀ΔT"],["Isotropic expansion coefficient","β≈3α"]]],
["Thermal physics","Heat transfer",[["Sensible heat","Q=mcΔT"],["Latent heat","Q=mL"],["Conduction rate","P=κAΔT/L"],["Convective heat rate","P=hA(Tₛ−T∞)"],["Net gray radiation","P=εσA(T⁴−T_env⁴)"]]],
["Thermodynamics","Fixed amount of ideal gas",[["Boyle at fixed T","P₁V₁=P₂V₂"],["Charles at fixed P","V₁/T₁=V₂/T₂"],["Isochoric pressure","P₁/T₁=P₂/T₂"],["Reversible adiabatic gas","PV^γ=constant"],["Isothermal reversible work","W=nRT ln(V₂/V₁)"]]],
["Thermodynamics","State functions",[["Enthalpy","H=U+PV"],["Helmholtz energy","F=U−TS"],["Gibbs energy","G=H−TS"],["Reversible entropy","dS=δQ_rev/T"],["Simple closed system","dU=T dS−P dV"]]],
["Thermodynamics","Heat cycles using positive heat magnitudes",[["Engine efficiency","η=W_out/Q_h"],["Cycle work","W_out=Q_h−Q_c"],["Carnot limit","η_C=1−T_c/T_h"],["Refrigerator coefficient","COP=Q_c/W_in"],["Heat pump coefficient","COP=Q_h/W_in"]]],
["Kinetic theory","Classical ideal gas",[["Mean kinetic energy","⟨K⟩=3k_BT/2"],["RMS speed","v_rms=√(3k_BT/m)"],["Most probable speed","v_p=√(2k_BT/m)"],["Mean speed","⟨v⟩=√(8k_BT/(πm))"],["Kinetic pressure","P=Nm⟨v²⟩/(3V)"]]],
["Statistical mechanics","Canonical ensemble",[["Inverse temperature","β=1/(k_BT)"],["Partition function","Z=Σe^(−βEᵢ)"],["State probability","pᵢ=e^(−βEᵢ)/Z"],["Canonical free energy","F=−k_BT ln Z"],["Mean energy","U=−∂ ln Z/∂β"]]],
["Electrostatics","Point charges in vacuum",[["Coulomb force magnitude","F=k|q₁q₂|/r²"],["Coulomb constant","k=1/(4πε₀)"],["Electric field","E=F/q"],["Point charge potential","V=kq/r"],["Electric potential energy","U=qV"]]],
["Electrostatics","Electric fields",[["Uniform electric flux","Φ=EA cos θ"],["Potential difference","ΔV=−∫E·dl"],["Potential gradient","E=−∇V"],["Electric dipole","p=qd"],["Dipole torque","τ=p×E"]]],
["Capacitance","Ideal capacitors",[["Capacitance","C=Q/V"],["Parallel plates","C=εA/d"],["Capacitor energy","U=CV²/2"],["Parallel capacitance","C_eq=ΣCᵢ"],["Series capacitance","1/C_eq=Σ1/Cᵢ"]]],
["Current electricity","Uniform conductors",[["Current","I=dQ/dt"],["Current density","J=I/A"],["Drift current magnitude","I=n|q|Av_d"],["Wire resistance","R=ρL/A"],["Conductivity","σ=1/ρ"]]],
["Circuits","Ideal lumped resistors",[["Series resistance","R_eq=ΣRᵢ"],["Parallel resistance","1/R_eq=Σ1/Rᵢ"],["Joule heating","P=I²R"],["Unloaded divider","V₂=V_in R₂/(R₁+R₂)"],["Resistor temperature model","R≈R₀(1+αΔT)"]]],
["Magnetism","Moving charges and currents",[["Lorentz force","F=q(E+v×B)"],["Wire force","F=IL×B"],["Gyroradius","r=mv⊥/(|q|B)"],["Cyclotron frequency","ω=|q|B/m"],["Magnetic moment","μ=NIA"]]],
["Magnetism","Steady fields in vacuum",[["Straight wire field","B=μ₀I/(2πr)"],["Loop center field","B=μ₀I/(2R)"],["Long solenoid","B=μ₀nI"],["Ideal toroid","B=μ₀NI/(2πr)"],["Parallel wire force per length","F/L=μ₀I₁I₂/(2πd)"]]],
["Induction","Magnetic flux",[["Uniform magnetic flux","Φ=BA cos θ"],["Faraday coil emf","ℰ=−N dΦ/dt"],["Motional emf perpendicular","ℰ=BLv"],["Self induction","ℰ=−L dI/dt"],["Inductor energy","U=LI²/2"]]],
["Alternating current","Sinusoidal steady state",[["RMS voltage","V_rms=V_peak/√2"],["Inductive reactance","X_L=ωL"],["Capacitive reactance","X_C=1/(ωC)"],["Series RLC magnitude","|Z|=√[R²+(X_L−X_C)²]"],["Resonant frequency","ω₀=1/√(LC)"]]],
["Electromagnetism","Vacuum fields",[["Speed of light","c=1/√(μ₀ε₀)"],["Plane wave amplitudes","E₀=cB₀"],["Electric energy density","u_E=ε₀E²/2"],["Magnetic energy density","u_B=B²/(2μ₀)"],["Poynting vector","S=E×B/μ₀"]]],
["Geometric optics","Paraxial rays",[["Refractive index","n=c/v"],["Snell law","n₁sin θ₁=n₂sin θ₂"],["Critical angle for n₁ above n₂","θ_c=asin(n₂/n₁)"],["Thin lens","1/f=1/u+1/v"],["Transverse magnification","M=−v/u"]]],
["Wave optics","Coherent light",[["Double slit maxima","d sin θ=mλ"],["Single slit minima for nonzero m","a sin θ=mλ"],["Small angle fringe spacing","Δy=λL/d"],["Malus law","I=I₀cos²θ"],["Brewster angle","tan θ_B=n₂/n₁"]]],
["Special relativity","Inertial frames",[["Lorentz factor","γ=1/√(1−v²/c²)"],["Time dilation","Δt=γΔτ"],["Length contraction","L=L₀/γ"],["Collinear velocity addition","u=(u′+v)/(1+u′v/c²)"],["Spacetime interval","s²=c²Δt²−|Δr|²"]]],
["Special relativity","Massive particles",[["Rest energy","E₀=mc²"],["Relativistic momentum","p=γmv"],["Total energy","E=γmc²"],["Relativistic kinetic energy","K=(γ−1)mc²"],["Rapidity","η=atanh(v/c)"]]],
["Quantum mechanics","Photons and matter",[["Photon energy","E=hν"],["Photon momentum","p=h/λ"],["Reduced Planck constant","ℏ=h/(2π)"],["Photoelectric maximum","K_max=hν−φ"],["Compton shift","Δλ=h(1−cos θ)/(mₑc)"]]],
["Quantum mechanics","One dimensional states",[["Normalization","∫|ψ|²dx=1"],["Momentum operator","p̂=−iℏ∂ₓ"],["Expectation","⟨A⟩=∫ψ*Âψ dx"],["Stationary states","Ĥψ=Eψ"],["Infinite well energy","Eₙ=n²π²ℏ²/(2mL²)"]]],
["Atomic physics","Hydrogen with heavy nucleus",[["Bohr radius","a₀=4πε₀ℏ²/(mₑe²)"],["Bohr orbit","rₙ=n²a₀"],["Hydrogen energy","Eₙ≈−13.6 eV/n²"],["Rydberg spectrum","1/λ=R(1/n₁²−1/n₂²)"],["Transition frequency","ν=|E₂−E₁|/h"]]],
["Quantum mechanics","Bound systems",[["Oscillator levels","Eₙ=ℏω(n+1/2)"],["Zero point spread","Δx₀=√[ℏ/(2mω)]"],["Angular momentum squared","L²=ℏ²ℓ(ℓ+1)"],["Angular projection","L_z=mℏ"],["Spin magnitude","|S|=ℏ√[s(s+1)]"]]],
["Solid state","Periodic crystals",[["Bragg law","2d sin θ=nλ"],["Cubic plane spacing","d=a/√(h²+k²+l²)"],["Group velocity","v_g=(1/ℏ)dE/dk"],["Band effective mass","1/m*=E″(k)/ℏ²"],["Fermi occupation","f=1/[e^((E−μ)/(k_BT))+1]"]]],
["Transport","Linear transport",[["Fick flux","J=−D∇c"],["Diffusion equation","∂c/∂t=D∇²c"],["One dimensional diffusion","⟨Δx²⟩=2Dt"],["Thermal diffusivity","α=κ/(ρcₚ)"],["Einstein mobility","D=μk_BT/|q|"]]],
["Lagrangian mechanics","Conservative mechanical systems",[["Lagrangian","L=T−V"],["Action","S=∫L dt"],["Canonical momentum","p=∂L/∂q̇"],["Euler Lagrange","d(∂L/∂q̇)/dt=∂L/∂q"],["Hamiltonian","H=Σpᵢq̇ᵢ−L"]]],
["Wave propagation","Dispersion and interference",[["Phase velocity","vₚ=ω/k"],["Group speed","v_g=dω/dk"],["Path phase shift","Δφ=2πΔr/λ"],["Two source intensity","I=I₁+I₂+2√(I₁I₂)cos Δφ"],["Deep water waves","ω²=gk"]]],
["Wave propagation","Acoustic boundaries at normal incidence",[["Acoustic impedance","Z=ρc"],["Pressure reflection","r=(Z₂−Z₁)/(Z₂+Z₁)"],["Intensity transmission","T=4Z₁Z₂/(Z₁+Z₂)²"]]]],"Space":[["Orbital mechanics","Elliptical orbits with μ=G(M+m)",[["Vis viva","v²=μ(2/r−1/a)"],["Periapsis","rₚ=a(1−e)"],["Apoapsis","rₐ=a(1+e)"],["Semilatus rectum","p=a(1−e²)"],["Orbit shape","r=p/(1+e cos ν)"]]],
["Orbital mechanics","Keplerian motion",[["Mean motion","n=√(μ/a³)"],["Mean anomaly","M=n(t−τ)"],["Kepler equation","M=E−e sin E"],["Radius from eccentric anomaly","r=a(1−e cos E)"],["Specific energy","ε=−μ/(2a)"]]],
["Orbital mechanics","Two body systems",[["Reduced mass","μᵣ=m₁m₂/(m₁+m₂)"],["Barycenter","m₁a₁=m₂a₂"],["Relative axis","a=a₁+a₂"],["Specific angular momentum","h=√(GMa(1−e²))"],["Areal rate","dA/dt=h/2"]]],
["Astrometry","Nearby stars",[["Parallax distance","d(pc)=1/p(arcsec)"],["Astrometric tangential speed","vₜ(km/s)=4.74047 μ(arcsec/yr)d(pc)"],["Space velocity","v=√(vᵣ²+vₜ²)"],["Proper motion","μ=√(μ_α*²+μ_δ²)"],["Small angular size","θ≈D/d"]]],
["Celestial coordinates","Observer at latitude φ",[["Hour angle","H=LST−α"],["Altitude","sin h=sin φ sin δ+cos φ cos δ cos H"],["Zenith distance","z=90°−h"],["Geometric rise hour angle","cos H₀=−tan φ tan δ"],["Upper culmination","h_max=90°−|φ−δ|"]]],
["Celestial coordinates","Sky geometry",[["Angular separation","cos θ=sin δ₁ sin δ₂+cos δ₁ cos δ₂ cos Δα"],["Sky solid angle","dΩ=cos δ dδ dα"],["Circular sky cap","Ω=2π(1−cos θ)"],["Full sky","Ω=4π sr"],["Plane parallel airmass","X≈sec z"]]],
["Observational astronomy","Optical telescopes",[["Collecting area","A=πD²/4"],["Rayleigh resolution","θ≈1.22λ/D"],["Focal ratio","N=f/D"],["Eyepiece magnification","|M|=f_obj/f_eye"],["Plate scale","s=206265/f(mm) arcsec/mm"]]],
["Observational astronomy","Photon counting",[["Photon rate","R=Pλ/(hc)"],["Detected counts","N=ηRt"],["Shot noise","σ=√N"],["Background limited ratio","SNR≈S/√B"],["Independent image stacking","SNRₙ=√n SNR₁"]]],
["Photometry","Magnitudes and extinction",[["Apparent magnitude","m=−2.5 log₁₀(F/F₀)"],["Distance modulus","m−M=5 log₁₀(d/10 pc)+A"],["Color index","B−V=m_B−m_V"],["Color excess","E(B−V)=(B−V)obs−(B−V)₀"],["Extinction ratio","R_V=A_V/E(B−V)"]]],
["Photometry","Flux and luminosity",[["Isotropic flux","F=L/(4πd²)"],["Bolometric magnitude","M_bol=M_bol,☉−2.5 log₁₀(L/L☉)"],["Bolometric correction","BC=M_bol−M_V"],["Spectral flux conversion","F_λ=F_ν c/λ²"],["Bolometric flux","F=∫F_ν dν"]]],
["Spectroscopy","Spectral lines",[["Redshift","z=(λobs−λ₀)/λ₀"],["Low speed radial motion","vᵣ≈cz"],["Resolving power","R=λ/Δλ"],["Equivalent width","W=∫(1−F_λ/F_c)dλ"],["Thermal velocity spread","σᵥ=√(k_BT/m)"]]],
["Radiation","Blackbody spectra",[["Wien displacement","λ_peak T≈2.898×10⁻³ m K"],["Rayleigh Jeans limit","B_ν≈2ν²k_BT/c²"],["Blackbody surface flux","F=σT⁴"],["Radiation energy density","u=4σT⁴/c"],["Isotropic radiation pressure","P=u/3"]]],
["Radiative transfer","Uniform medium",[["Optical depth","τ=∫α ds"],["Source function","S=j/α"],["Constant source solution","I=I₀e^(−τ)+S(1−e^(−τ))"],["Absorption extinction","A=(2.5/ln 10)τ"],["Photon mean free path","ℓ=1/(nσ)"]]],
["Stellar structure","Spherical stars",[["Mass continuity","dm/dr=4πr²ρ"],["Luminosity gradient","dL/dr=4πr²ρε"],["Mean stellar density","ρ̄=3M/(4πR³)"],["Ideal stellar gas","P=ρk_BT/(μmᵤ)"],["Radiative gradient","dT/dr=−3κρL/(64πσr²T³)"]]],
["Stellar evolution","Characteristic scales",[["Dynamical time","t_dyn≈√(R³/GM)"],["Kelvin Helmholtz time","t_KH≈GM²/(RL)"],["Nuclear lifetime estimate","t≈ηfMc²/L"],["Solar type mass luminosity","L/L☉≈(M/M☉)^3.5"],["Eddington luminosity","L_Edd=4πGMc/κ"]]],
["Stellar populations","Counting stars",[["Power law initial mass function","dN/dM=AM^(−α)"],["Population mass","M_tot=∫M(dN/dM)dM"],["Mass to light ratio","Υ=M_tot/L_tot"],["Specific star formation","sSFR=SFR/M_star"],["Gas depletion time","t_dep=M_gas/SFR"]]],
["Binary stars","Spectroscopic binaries",[["Velocity amplitude","K₁=2πa₁ sin i/(P√(1−e²))"],["Binary mass function","f=PK₁³(1−e²)^(3/2)/(2πG)"],["Mass ratio","q=K₁/K₂"],["Radial velocity","vᵣ=γ+K[cos(ν+ω)+e cos ω]"],["Circular eclipse crossing","t≈2R/v_rel"]]],
["Exoplanets","Circular transits with uniform stellar brightness",[["Transit depth","δ≈(Rₚ/R_star)²"],["Impact parameter","b=a cos i/R_star"],["Transit probability","P≈(R_star+Rₚ)/a"],["Central transit duration","T=(P_orb/π)asin[(R_star+Rₚ)/a]"],["Transit density for small planet","ρ_star≈3π(a/R_star)³/(GP_orb²)"]]],
["Planetary science","Planet environments",[["Uniform equilibrium temperature","T=[L(1−A)/(16πσa²)]^(1/4)"],["Atmospheric height","H=k_BT/(mg)"],["Isothermal density","ρ=ρ₀e^(−z/H)"],["Hill radius for circular orbit","r_H≈a(m/3M)^(1/3)"],["Fluid Roche limit","d≈2.44R_M(ρ_M/ρ_m)^(1/3)"]]],
["Interstellar medium","Clouds and ionization",[["Column density","N=∫n ds"],["Emission measure","EM=∫nₑ² dl"],["Dispersion measure","DM=∫nₑ dl"],["Recombination time","t_rec=1/(α_B nₑ)"],["Strömgren radius","R_S=[3Q/(4πα_B n²)]^(1/3)"]]],
["Star formation","Uniform clouds",[["Free fall time","t_ff=√[3π/(32Gρ)]"],["Jeans mass","M_J=4πρ(λ_J/2)³/3"],["Virial parameter","α_vir=5σᵥ²R/(GM)"],["Uniform binding energy","U=−3GM²/(5R)"],["Isothermal sound speed","cₛ=√(k_BT/μmᵤ)"]]],
["Galactic dynamics","Galaxies and clusters",[["Spherical enclosed mass","M(r)=rv_c²/G"],["Angular rotation","Ω=v_c/r"],["Virial equilibrium","2⟨K⟩+⟨U⟩=0"],["Exponential disk","Σ=Σ₀e^(−r/R_d)"],["Infinite exponential disk mass","M=2πΣ₀R_d²"]]],
["Black holes","Nonrotating compact objects",[["Photon sphere","r_ph=3GM/c²"],["Innermost stable circular orbit","r_ISCO=6GM/c²"],["Horizon area","A=4πrₛ²"],["Static gravitational redshift","1+z=(1−rₛ/r)^(−1/2)"],["Hawking temperature","T_H=ℏc³/(8πGk_BM)"]]],
["Accretion","Steady spherical and thin disk estimates",[["Accretion luminosity","L=ηṁc²"],["Eddington ratio","λ=L/L_Edd"],["Spherical inflow","ṁ=4πr²ρ|vᵣ|"],["Bondi radius convention","r_B=GM/cₛ²"],["Newtonian disk flux","F=3GMṁ[1−√(r_in/r)]/(8πr³)"]]],
["Gravitational lensing","Thin point lens with angular diameter distances",[["Weak deflection","α̂=4GM/(bc²)"],["Einstein angle","θ_E=√[4GM D_ls/(c²D_lD_s)]"],["Lens equation","β=θ−θ_E²/θ"],["Image positions","θ±=(β±√(β²+4θ_E²))/2"],["Point magnification for u=β/θ_E positive","A=(u²+2)/(u√(u²+4))"]]],
["Cosmology","Expanding universe with present scale one",[["Scale and redshift","1+z=1/a"],["Critical density","ρ_c=3H²/(8πG)"],["Density parameter","Ωᵢ=ρᵢ/ρ_c"],["CMB temperature","T=T₀(1+z)"],["Deceleration parameter","q=−a ä/ȧ²"]]],
["Cosmology","Cosmological distance measures",[["Hubble distance","D_H=c/H₀"],["Comoving radial distance","D_C=c∫₀ᶻ dz′/H(z′)"],["Luminosity distance","D_L=(1+z)D_M"],["Angular diameter distance","D_A=D_M/(1+z)"],["Lookback time","t_L=∫₀ᶻ dz′/[(1+z′)H(z′)]"]]],
["Gravitational waves","Circular binary at leading order",[["Chirp mass","ℳ=(m₁m₂)^(3/5)/(m₁+m₂)^(1/5)"],["Dominant frequency","f_GW=2f_orb"],["Chirp rate","df/dt=(96/5)π^(8/3)(Gℳ/c³)^(5/3)f^(11/3)"]]]]};

const references = {
  Math: ["Mathematics • OpenStax", "https://openstax.org/subjects/math"],
  Physics: ["University Physics • OpenStax", "https://openstax.org/subjects/science"],
  Space: ["Astronomy 2e • OpenStax", "https://openstax.org/details/books/astronomy-2e"]
};

for (const [group, sections] of Object.entries(referenceGroups)) {
  for (const [subject, context, pairs] of sections) {
    const ids = pairs.map(([name]) => group.toLowerCase() + "-" + name.toLowerCase().replace(/[^a-z0-9]+/g,"-"));
    const [source, href] = references[group];
    pairs.forEach(([name,formula], i) => {
      const sym = formula.split(/[=≈≡⇒]/)[0];
      equations.push({
        id: ids[i], group, name, topic:subject.toUpperCase(), formula, sym, sub:context,
        description: context + " · " + subject, type:"Reference", period:"Undated",
        level:group==="Space" ? "Advanced undergraduate" : "Intermediate",
        example:"Related formulas include " + pairs[(i+1)%pairs.length][0] + " and " + pairs[(i+2)%pairs.length][0] + ".",
        assumption:context, source:"Further reading · " + source, href,
        defaults:{}, params:[], prereq:[], next:ids.filter(id=>id!==ids[i]),
        vars:[[sym || name,name]],
        draw(c,w,h){
          grid(c,w,h);
          c.save();
          c.textAlign="center";
          const siblings=pairs.filter(pair=>pair[0]!==name);
          const center=h*.53;
          siblings.forEach(([title,rule],index)=>{
            const x=w*(index%2 ? .74 : .26);
            const y=center+(index<2 ? -.18 : .18)*h;
            c.strokeStyle="#436080";
            c.beginPath();
            c.moveTo(w/2,center);
            c.lineTo(x,y);
            c.stroke();
            c.fillStyle="#111d2c";
            c.fillRect(x-w*.225,y-26,w*.45,52);
            c.fillStyle="#aec2da";
            c.font="13px sans-serif";
            c.fillText(title,x,y-6,w*.42);
            c.fillStyle="#75e1d3";
            c.font="16px Cambria Math, serif";
            c.fillText(rule,x,y+15,w*.42);
          });
          c.fillStyle="#0b0e15";
          c.fillRect(w*.2,center-16,w*.6,32);
          c.fillStyle="#f1c477";
          c.font="15px sans-serif";
          c.fillText(name,w/2,center+5,w*.58);
          c.restore();
        },
        metrics:()=>[["FIELD",group,""],["FORMAT","Reference",""],["RELATED",ids.length-1,""]]
      });
    });
  }
}
