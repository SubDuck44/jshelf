{
  outputs = { flake-utils, nixpkgs, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
        inherit (pkgs.lib) getExe pipe readFile toLower trim;
        inherit (pkgs.lib.fileset) toSource unions;

        repo = pipe ./repo [ readFile trim toLower ];

        nodejs = pkgs.nodejs_26;
      in
      rec {
        packages = {
          default = pkgs.stdenv.mkDerivation (drv: {
            pname = "jshelf";
            version = "1.0.3";

            src = toSource {
              root = ./.;
              fileset = unions [
                ./package.json
                ./pnpm-lock.yaml
                ./rollup.config.ts
                ./tsconfig.json
                ./vite.config.ts

                ./src
              ];
            };

            nativeBuildInputs = with pkgs; [
              makeBinaryWrapper
              nodejs
              pnpm
              pnpmConfigHook
            ];

            pnpmDeps = pkgs.fetchPnpmDeps {
              inherit (drv) pname version src;
              fetcherVersion = 5;
              hash = "sha256-dHzqvDJWe3Wv5mbIdFhOUZOVKVooW/xjA1ooVR4JLP0=";
            };

            buildPhase = ''
              pnpm frontend
              pnpm backend
            '';

            installPhase = ''
              mkdir -p $out/bin

              makeWrapper ${getExe nodejs} $out/bin/${drv.pname} \
                --add-flag $out/lib/backend.cjs \
                --set STATIC_FILES $out/dist

              cp -r dist $out
              install -Dm644 {src,$out/lib}/backend.cjs
            '';

            meta.mainProgram = drv.pname;
          });

          image = pkgs.dockerTools.buildImage {
            name = packages.default.pname;
            tag = "latest";

            config = {
              Cmd = [ (getExe pkgs.tini) (getExe packages.default) ];

              Labels = {
                "org.opencontainers.image.source" = "https://github.com/${repo}";
                "org.opencontainers.image.description" = "JShelf";
                "org.opencontainers.image.licenses" = "GPL-3.0-or-later";
              };
            };
          };
        };

        devShells.default = pkgs.mkShell {
          inputsFrom = [ packages.default ];

          packages = with pkgs; [
            dive
            sqlite-interactive
            tokei
          ];

          shellHook = ''
            export STATIC_FILES=$PWD/dist
          '';
        };
      }
    );
}
