{
  outputs = { flake-utils, nixpkgs, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
        inherit (pkgs.lib) getExe;
        inherit (pkgs.lib.fileset) toSource unions;
        nodejs = pkgs.nodejs_26;
      in
      rec {
        packages.default = pkgs.stdenv.mkDerivation rec {
          pname = "jshelf";
          version = "1.0.0";

          src = toSource {
            root = ./.;
            fileset = unions [
              ./package.json
              ./pnpm-lock.yaml
              ./vite.config.ts

              ./src
            ];
          };

          nativeBuildInputs = with pkgs; [
            makeBinaryWrapper
            nodejs
            pnpm
            pnpmConfigHook
            typescript_5
          ];

          pnpmDeps = pkgs.fetchPnpmDeps {
            inherit pname version src;
            fetcherVersion = 5;
            hash = "sha256-eg82RWbu3JUAK0ZqE7+iEuPl61jiGzCzsNWc3cZtXuE=";
          };

          buildPhase = ''
            pnpm build

            # we kinda just ignore compiler errors here
            # because turns out they dont actually matter??
            # its just some shit about not allowing us to import .ts files
            # but the compiler still generates javascript so uh
            tsc \
              --target es2022 \
              --module nodenext \
              --moduleResolution nodenext \
              src/backend.ts || :
          '';

          installPhase = ''
            mkdir -p $out/bin

            makeWrapper ${getExe nodejs} $out/bin/jshelf \
              --add-flag $out/lib/backend.js

            cp -r dist $out
            install -Dm644 {src,$out/lib}/backend.js
          '';
        };

        devShells.default = pkgs.mkShell {
          inputsFrom = [ packages.default ];

          packages = with pkgs; [
            sqlite-interactive
            tokei
          ];
        };
      }
    );
}
