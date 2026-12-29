# Fills the odd flight frames from their neighbours. They are only seen in motion.
for t in tall wide; do rm -rf tw/$t; mkdir -p tw/$t; for i in $(seq 0 74); do ln -s $PWD/out/$t/f$(printf %03d $((i*2))).png tw/$t/s$(printf %03d $i).png; done
ffmpeg -y -loglevel error -framerate 10 -i tw/$t/s%03d.png -vf "minterpolate=fps=20:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none" -start_number 0 tw/$t/o%03d.png
for i in $(seq 1 2 147); do f=$(printf %03d $i); [ -f out/$t/f$f.png ] || cp tw/$t/o$f.png out/tw-$t-$f.png; done; done
