# The night street

Every picture and video on the home page is rendered from these files. No stock, no AI images.

- `street.py`: houses, trees, street furniture and materials.
- `hero.py`, `house.py`: the opening and the 5-Deal Test. One picture without lights, one per light, one depth picture. `src/components/night/scene.ts` adds the lights live.
- `flight.py`: the scroll flight, 150 frames, `wide` and `tall`.
- `loops.py`: `mail`, `stamp`, `months`.
- `pack.py`: turns the renders into `public/night`.

`tween.sh` fills the odd flight frames after 51 from their neighbours. They are only seen in motion.

Run with Python 3.13 and `pip install bpy scipy pillow`. The paths at the top of the files point to `/home/user/render`.
Example: `python flight.py wide 1360 766 10 0:150` then `python pack.py flight:wide`.
